---
sidebar_position: 6
title: "05 — Vistas Materializadas"
---

# 05 — Vistas Materializadas

## MV_TBL_TEEL_Divipole_Expandida

MV de mayor complejidad computacional. Expande cada puesto de votación en **N filas — una por mesa** — usando `generate_series` sobre `Can_Mesa`.

| Columna | Descripción |
|---------|-------------|
| `ID_Divipole_Mesa` | Clave derivada: Cod_Depto \|\| Cod_Mpio \|\| Cod_Zona \|\| Cod_Puesto \|\| TO_CHAR(mesa, 'FM000') |
| `Cod_Departamento` / `Cod_Municipio` / `Cod_Zona` / `Cod_Puesto` / `Cod_Mesa` | Jerarquía geográfica completa |
| `Des_Pais` | COLOMBIA o Des_Municipio si Cod_Departamento = '88' (San Andrés — exterior) |
| `Des_Departamento` / `Des_Municipio` / `Des_Comuna` / `Des_Puesto` | Descripciones textuales |
| `Latitud` / `Longitud` | Coordenadas geográficas |
| `ID_Eleccion` | Filtrada a la elección activa en mv_settings |

**Índices:** UNIQUE (ID_Eleccion, ID_Divipole_Mesa), ID_Eleccion, (Des_Departamento, Des_Municipio), (Des_Municipio), (Des_Comuna), (Cod_Puesto), (Cod_Mesa), (Latitud, Longitud).

:::warning RENDIMIENTO
La MV se construye vía DROP + CREATE WITH NO DATA + REFRESH. Durante el REFRESH la tabla está bloqueada. Evaluar `REFRESH CONCURRENTLY`.
:::

## MV_TBL_TEEL_Integracion_Actores_Electorales

MV más compleja del sistema. Consolida mediante **3 ramas UNION ALL:**

- `TBL_TEEL_Electoral_Actor` — Actores electorales principales (auditores, observadores)
- `TBL_TEEL_Testigo_Mesa` — Testigos asignados a mesas específicas
- `TBL_TEEL_Testigo_Comision` — Testigos asignados a comisiones escrutadoras

| Columna | Descripción |
|---------|-------------|
| `ID_Hash` | Hash determinístico de unicidad |
| `Origen_Tabla` | TBL_TEEL_Electoral_Actor / Testigo_Mesa / Testigo_Comision |
| `Full_Name` | Nombre en UPPER() |
| `Tipo_Testigo` | TESTIGO PRINCIPAL / TESTIGO REMANENTE / etc. |
| `SubTipo_Testigo` | TESTIGO PRINCIPAL, AUDITOR, OBS_NACIONAL, AUXILIAR, MUNICIPAL, CNE, GENERAL, ZONAL |
| `Clasificacion_Testigo` | NO APLICA / Validar (según origen) |
| `ID_Divipole_Mesa` | Llave de localización — join con Divipole_Expandida |
| `Descripcion_Estado` | ACREDITADO / POSTULADO |
| `ID_Political_Organization` | Organización política |
| `Resolution_Number` | Número de resolución |
| `Asistir` | boolean — confirmación de presencia el día de la elección |

**Índices:** UNIQUE (ID_Hash), ID_Eleccion, ID_Divipole_Mesa, ID_Political_Organization, Descripcion_Estado, (Tipo_Testigo, SubTipo_Testigo), (Tipo_Testigo, SubTipo_Testigo, Clasificacion_Testigo).

## MV_TBL_TEEL_Credencial

MV simplificada sobre TBL_TEEL_Credencial. Proyecta solo columnas operacionales: `ID_Credential`, `Identification_Number`, `Credential_Type`, `ID_Organizacion_Politica`, `ID_Eleccion`. Filtrada al ID_Eleccion activo en mv_settings.

**Índices:** UNIQUE (ID_Credential).

## MV_TBL_TEEL_Usuario

MV sobre TBL_TEEL_Usuario. Sin filtro de elección (incluye todos los usuarios registrados). Proyecta: `Nombre_Apellido`, `ID_Organizacion_Politica`, `ID_Eleccion`, `Identification`, `ID_Tipo_Usuario`, `ID_Usuario`.

**Índices:** UNIQUE (ID_Usuario).
