---
sidebar_position: 1
title: "Normalización de texto para coincidencia en PostgreSQL"
---

# Normalización de Texto para Coincidencia de Registros en PostgreSQL

## Problema que resuelve

Cuando dos tablas deben relacionarse por un campo de texto libre (nombres, descripciones, etiquetas), es común que los valores **representen lo mismo semánticamente pero difieran en su escritura**. Esto impide que un `JOIN` o `UPDATE` estándar funcione correctamente.

Ejemplos típicos del problema:

| Tabla origen     | Tabla catálogo     | JOIN estándar |
|------------------|--------------------|---------------|
| `Bogotá`         | `BOGOTA D.C.`      | ❌ Falla       |
| `Nariño`         | `NARIÃO`           | ❌ Falla       |
| `Norte de Santander` | `NORTE DE SAN` | ❌ Falla       |
| `Valle del Cauca`| `VALLE`            | ❌ Falla       |

---

## Técnica: Normalización progresiva por capas

La estrategia consiste en aplicar **transformaciones deterministas al texto antes de comparar**, eliminando las diferencias superficiales que no afectan el significado.

### Capa 1 — Eliminación de mayúsculas/minúsculas

```sql
UPPER(texto)
```

Convierte todo a mayúsculas antes de comparar. Resuelve diferencias de capitalización.

`Bogotá` → `BOGOTÁ`  
`bogotá` → `BOGOTÁ`

---

### Capa 2 — Eliminación de espacios extremos

```sql
TRIM(texto)
```

Elimina espacios al inicio y al final del valor. Frecuente en datos cargados desde Excel o CSV.

`' Bogotá '` → `'Bogotá'`

---

### Capa 3 — Eliminación de tildes y caracteres especiales

```sql
TRANSLATE(texto,
    'ÁÉÍÓÚÀÈÌÒÙÄËÏÖÜÂÊÎÔÛÑ',
    'AEIOUAEIOUAEIOUAEIOUN')
```

`TRANSLATE` reemplaza cada carácter del segundo argumento por el correspondiente en el tercer argumento, **posición a posición**. Es una función nativa de PostgreSQL, **inmutable** (el planner puede optimizarla) y no requiere extensiones.

`NARIÑO` → `NARINO`  
`BOGOTÁ` → `BOGOTA`  
`CÓRDOBA` → `CORDOBA`

---

### Composición de las tres capas

```sql
TRANSLATE(
    UPPER(TRIM(texto)),
    'ÁÉÍÓÚÀÈÌÒÙÄËÏÖÜÂÊÎÔÛÑ',
    'AEIOUAEIOUAEIOUAEIOUN'
)
```

Al componer las tres funciones se obtiene una **forma canónica** del texto: sin espacios extremos, en mayúsculas y sin tildes. Dos valores que representen el mismo nombre producirán la misma forma canónica y podrán compararse con `=`.

---

### Capa complementaria — Mapeo manual explícito

Cuando el texto tiene **abreviaciones, siglas o nombres completamente distintos** al catálogo (`NORTE DE SAN` vs `Norte de Santander`, `VALLE` vs `Valle del Cauca`), ninguna transformación automática puede resolver la coincidencia.

En ese caso la técnica correcta es un **mapeo de valores explícito** mediante una tabla de valores en memoria:

```sql
FROM (VALUES
    ('código_1', 'NOMBRE EN ORIGEN'),
    ('código_2', 'OTRO NOMBRE')
) AS m(codigo, nombre)
WHERE forma_canonica(origen) = m.nombre
```

Este patrón evita tablas temporales, es ejecutado como un `VALUES` scan en memoria por el planner de PostgreSQL, y es completamente transparente y auditable.

---

## Flujo de decisión

```
¿Los textos coinciden con JOIN estándar?
        │
        ├─ SÍ → No se necesita normalización
        │
        └─ NO
             │
             ├─ ¿Difieren en mayúsculas/tildes/espacios?
             │        └─ Aplicar TRANSLATE + UPPER + TRIM
             │
             └─ ¿Son abreviaciones o nombres distintos?
                      └─ Mapeo manual explícito con VALUES
```

---

## Propiedades técnicas relevantes en PostgreSQL

| Propiedad | Detalle |
|-----------|---------|
| `UPPER` | Inmutable, soporta collation `C` y `default` |
| `TRIM` | Elimina por defecto espacios (`' '`), configurable |
| `TRANSLATE` | Inmutable, opera carácter a carácter, O(n) sobre la longitud del string |
| `VALUES` inline | Materializado en memoria por el planner, sin I/O a disco |
| Índices funcionales | Se puede crear un índice sobre `TRANSLATE(UPPER(TRIM(col)))` para acelerar búsquedas recurrentes |

---

## Índice funcional recomendado si la consulta es frecuente

Cuando el patrón de normalización se usa repetidamente en `WHERE` o `JOIN`, el planner no puede usar índices estándar sobre la columna original. La solución es crear un **índice funcional** que precalcule la forma canónica:

```sql
CREATE INDEX idx_indicadores_depto_normalizado
    ON report.indicadores_departamentales (
        TRANSLATE(
            UPPER(TRIM(departamento)),
            'ÁÉÍÓÚÀÈÌÒÙÄËÏÖÜÂÊÎÔÛÑ',
            'AEIOUAEIOUAEIOUAEIOUN'
        )
    );
```

Con este índice, cualquier consulta que use la misma expresión en el `WHERE` o `JOIN ON` será resuelta por **Index Scan** en lugar de Sequential Scan, independientemente del volumen de datos.

---

## Cuándo NO es suficiente esta técnica

| Escenario | Técnica adecuada |
|-----------|-----------------|
| Errores tipográficos (`Anttioquia`) | Similitud trigram (`pg_trgm`, `similarity()`) |
| Nombres en idiomas distintos | Tablas de traducción o normalización semántica |
| Abreviaciones variables | Mapeo manual o diccionario de equivalencias |
| Datos sin estructura fija | NLP o modelos de embeddings |

---

## Conclusión

La composición `TRANSLATE + UPPER + TRIM` es la técnica de menor costo y mayor confiabilidad para resolver diferencias superficiales entre textos en PostgreSQL. Opera en tiempo de ejecución sin dependencias externas, es compatible con índices funcionales, y puede combinarse con mapeos manuales explícitos para cubrir los casos donde la transformación automática no es suficiente.
