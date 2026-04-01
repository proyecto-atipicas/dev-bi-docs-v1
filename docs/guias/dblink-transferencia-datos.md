---
sidebar_position: 6
title: "Guía — Transferencia de datos entre bases con dblink"
---

# Guía: Transferencia de datos entre bases de datos con `dblink`

> **Caso de uso:** Mover o copiar registros de una tabla en una base de datos origen hacia otra base de datos destino, **dentro del mismo cluster PostgreSQL**.

---

## Requisitos previos

- Ambas bases en el **mismo cluster PostgreSQL**
- Tener **usuario y password** con acceso a la base origen
- Permisos para crear extensiones (o pedírselo al DBA)

---

## Paso 1 — Habilitar la extensión `dblink`

Conectado en la base **DESTINO**, ejecutar:

```sql
CREATE EXTENSION IF NOT EXISTS dblink;

-- Verificar que quedó activa
SELECT * FROM pg_extension WHERE extname = 'dblink';
```

---

## Paso 2 — Inspeccionar las columnas de la tabla origen

Conectado en la base **ORIGEN**, obtener el esquema de la tabla:

```sql
SELECT 
    column_name,
    data_type,
    character_maximum_length,
    numeric_precision,
    numeric_scale
FROM information_schema.columns
WHERE table_schema = 'nombre_schema'   -- ej: dane
  AND table_name   = 'nombre_tabla'    -- ej: dnp_terridata
ORDER BY ordinal_position;
```

> 💡 Este paso es clave para construir correctamente la definición de columnas en el `dblink`.

---

## Paso 3 — Mapeo de tipos de datos

Referencia para traducir tipos de `information_schema` al formato que usa `dblink`:

| `data_type` en info schema | Tipo en `dblink` |
|---|---|
| `character varying` + length | `VARCHAR(n)` |
| `character varying` sin length | `TEXT` |
| `integer` | `INTEGER` |
| `numeric` + precision + scale | `NUMERIC(p, s)` |
| `boolean` | `BOOLEAN` |
| `date` | `DATE` |
| `timestamp without time zone` | `TIMESTAMP` |
| `timestamp with time zone` | `TIMESTAMPTZ` |
| `bigint` | `BIGINT` |
| `double precision` | `FLOAT8` |
| `text` | `TEXT` |

---

## Paso 4 — Establecer la conexión

**Opción A — Conexión directa en el query** (uso puntual):

```sql
-- La conexión va directo en el INSERT
'dbname=nombre_db_origen user=tu_usuario password=tu_password'
```

**Opción B — Conexión nombrada** (recomendada si se van a correr varios queries):

```sql
-- Crear la conexión una sola vez
SELECT dblink_connect(
    'nombre_conexion',
    'dbname=nombre_db_origen user=tu_usuario password=tu_password'
);

-- Al terminar, cerrarla
SELECT dblink_disconnect('nombre_conexion');
```

---

## Paso 5 — Verificar el SELECT antes de insertar

Siempre probar primero que el query trae los datos correctos:

```sql
SELECT *
FROM dblink(
    'dbname=nombre_db_origen user=tu_usuario password=tu_password',
    'SELECT * FROM schema_origen.tabla_origen WHERE condicion = valor'
) AS t(
    columna1  VARCHAR(n),
    columna2  INTEGER,
    columna3  NUMERIC(p,s)
    -- ... resto de columnas
)
LIMIT 10;
```

---

## Paso 6 — Ejecutar el INSERT

Conectado en la base **DESTINO**:

```sql
INSERT INTO schema_destino.tabla_destino
SELECT *
FROM dblink(
    'dbname=nombre_db_origen user=tu_usuario password=tu_password',
    'SELECT * FROM schema_origen.tabla_origen WHERE condicion = valor'
) AS t(
    columna1  VARCHAR(n),
    columna2  INTEGER,
    columna3  NUMERIC(p,s)
    -- ... resto de columnas
);
```

### Ejemplo real usado en este proyecto:

```sql
INSERT INTO report.dnp_terridata
SELECT *
FROM dblink(
    'dbname=db_elecciones_historico user=tu_usuario password=tu_password',
    'SELECT * FROM dane.dnp_terridata WHERE anio = 2023'
) AS t(
    codigo_departamento VARCHAR(2),
    departamento        VARCHAR(50),
    codigo_entidad      VARCHAR(5),
    entidad             VARCHAR(50),
    dimension           VARCHAR(50),
    subcategoria        VARCHAR(100),
    indicador           VARCHAR(255),
    dato_numerico       NUMERIC(6,2),
    dato_cualitativo    VARCHAR(100),
    anio                INTEGER,
    mes                 INTEGER,
    fuente              VARCHAR(150),
    unidad_medida       VARCHAR(150)
);
```

---

## Paso 7 — Verificar el resultado

```sql
-- Contar registros insertados
SELECT COUNT(*) FROM schema_destino.tabla_destino WHERE condicion = valor;

-- Vista rápida
SELECT * FROM schema_destino.tabla_destino WHERE condicion = valor LIMIT 10;
```

---

## Manejo de duplicados

Si la tabla destino tiene llave primaria y puede haber registros repetidos:

```sql
INSERT INTO schema_destino.tabla_destino
SELECT *
FROM dblink(...) AS t(...)
ON CONFLICT DO NOTHING;
```

---

## Flujo completo resumido

```
1. CREATE EXTENSION dblink          → Habilitar en DESTINO
2. information_schema.columns       → Ver columnas de la tabla ORIGEN
3. Mapear tipos de datos            → Preparar la definición del dblink
4. SELECT con dblink LIMIT 10       → Verificar antes de insertar
5. INSERT ... SELECT * FROM dblink  → Ejecutar la transferencia
6. COUNT(*) en DESTINO              → Confirmar los registros
```

---

## Errores comunes y soluciones

| Error | Causa | Solución |
|---|---|---|
| `function dblink does not exist` | Extensión no habilitada | `CREATE EXTENSION dblink` |
| `password or GSSAPI credentials required` | Usuario no es superuser | Agregar `user=` y `password=` en la conexión |
| `column X does not exist` | Tipo mal definido en `AS t(...)` | Revisar el mapeo de tipos del Paso 3 |
| `duplicate key value` | Registro ya existe en destino | Usar `ON CONFLICT DO NOTHING` |
| `permission denied` | Sin permisos en origen o destino | Verificar roles del usuario |

---

> **Tip final:** Esta misma técnica sirve para cualquier tabla entre bases del mismo cluster. Solo cambiá el `dbname`, `schema`, `tabla` y las `columnas` según el caso.

---

## Ver también

- [Dashboard de optimización — Borrados vs insertados (monitoreo)](./dashboard-optimize-monitoreo.md): gráfica de borrados e insertados por ejecución, escala logarítmica y paleta CNE en el panel `/dashboard-optimize`.

