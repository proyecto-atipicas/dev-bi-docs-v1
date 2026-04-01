---
sidebar_position: 8
title: "07 — Tablas Locales e Índices"
---

# 07 — Tablas Locales (public) e Índices

## TBL_TEEL_Divipole_Expandida

Tabla física que replica el contenido de la MV/VW de Divipole. Se sincroniza vía `sp_divipole_expandida()`.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `comp` | text PK | MD5 de todos los campos — clave de idempotencia para sync |
| `ID_Divipole_Mesa` | text | Clave derivada de ubicación geográfica + mesa |
| `ID_Divipole` | text | Concatenación Cod_Departamento \|\| Cod_Municipio |
| `Cod_Departamento` / `Cod_Municipio` / `Cod_Zona` / `Cod_Puesto` / `Cod_Mesa` | varchar | Jerarquía geográfica |
| `Des_Pais` / `Des_Departamento` / `Des_Municipio` / `Des_Comuna` / `Des_Puesto` | varchar | Descripciones textuales |
| `Latitud` / `Longitud` | varchar | Coordenadas |
| `ID_Eleccion` | text | Proceso electoral |

**Índices:** pk_divipole_expandida (PK · comp), idx_divipole_expandida_uid (UNIQUE · ID_Eleccion, ID_Divipole_Mesa), idx_divipole_eleccion_depto_mesa, idx_divipole_expandida_eleccion_depto_mpio, idx_divipole_expandida_eleccion_mpio, idx_divipole_expandida_eleccion_comuna, idx_divipole_expandida_eleccion_puesto, idx_divipole_expandida_eleccion_mesa, idx_divipole_expandida_eleccion_geo, idx_divipole_expandida_eleccion_detalle.

## TBL_TEEL_Integracion_Actores_Electorales

Tabla de actores unificados. **Fuente principal de Power BI** para dashboards de cobertura, acreditación y gestión de testigos.

:::warning OBSERVACIÓN
Esta tabla no tiene PRIMARY KEY formal. El campo `comp` actúa como clave de sincronización pero no es constraint. Esto permite duplicados si el SP falla a mitad de proceso.
:::

**Índices (23+):** idx_integracion_comp_hash (HASH · comp), idx_integracion_actores_id_eleccion, idx_integracion_eleccion_divipole_mesa, idx_integracion_eleccion_mesa_estado, idx_integracion_eleccion_org_tipoactor, idx_integracion_eleccion_org_sutipoactor, idx_integracion_estado_acreditado (PARTIAL WHERE Estado='ACREDITADO'), idx_integracion_estado_postulado (PARTIAL WHERE Estado='POSTULADO'), idx_integracion_mesas_cubiertas (PARTIAL WHERE Asistir=true), idx_integracion_mesas_sin_cobertura (PARTIAL WHERE Asistir=false), idx_integracion_eleccion_subtipo_testigo (INCLUDE), idx_integracion_tipo_actor_parcial (PARTIAL), entre otros.

## TBL_TEEL_Circunscripcion_Territorial_Expandida

**Índices:** pk_circunscripcion_territorial_expandida (PK · comp), idx_circ_terr_expandida_id_eleccion, idx_circ_terr_expandida_eleccion_divipole, idx_circ_terr_expandida_eleccion_org.
