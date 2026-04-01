---
sidebar_position: 13
title: "12 — Riesgos y Recomendaciones"
---

# 12 — Análisis de Riesgos y Recomendaciones

## Riesgos identificados

### 01 — CRÍTICO: UUIDs de elección hardcodeados en 3 funciones de construcción de MV

- **Impacto:** Al cambiar proceso electoral, las MVs no se refrescan con datos del nuevo proceso hasta modificar el código fuente.
- **Recomendación:** Migrar todas las funciones para leer ID activo desde `mv_settings`.

### 02 — CRÍTICO: Contraseña FDW en texto plano en DDL

- **Impacto:** Exposición de credenciales de acceso a 4 bases de producción en cualquier backup/dump.
- **Recomendación:** Rotar contraseña + usar AWS Secrets Manager + eliminar del DDL.

### 03 — ALTO: VW_TBL_TEEL_Integracion_Actores_Electorales tiene UUIDs hardcodeados

- **Impacto:** Vista no refleja nuevos procesos electorales sin recreación manual.
- **Recomendación:** Parametrizar vía `mv_settings` o función generadora.

### 04 — ALTO: Sin PRIMARY KEY en TBL_TEEL_Integracion_Actores_Electorales

- **Impacto:** Posibilidad de duplicados ante fallos del SP. Sin integridad referencial.
- **Recomendación:** Agregar constraint PRIMARY KEY en `ID_Hash` o `comp`.

### 05 — MEDIO: REFRESH MATERIALIZED VIEW sin CONCURRENTLY

- **Impacto:** Durante el refresh, la MV está bloqueada para lectura. Power BI obtiene errores o espera.
- **Recomendación:** Usar `REFRESH CONCURRENTLY` — los índices únicos ya están en lugar.

### 06 — MEDIO: Cursor row-by-row en SPs de sync

- **Impacto:** Para volúmenes muy altos (>500K filas), el proceso puede ser muy lento comparado con INSERT batch.
- **Recomendación:** Cambiar FETCH NEXT por FETCH BULK N + INSERT multi-row.

### 07 — MEDIO: Foreign Table scan sin filtros pushdown garantizados

- **Impacto:** Si el planner no hace pushdown de predicados a la FT, se traen todas las filas por red y se filtran localmente.
- **Recomendación:** Revisar EXPLAIN de queries sobre FTs. Agregar opciones `fetch_size` al servidor FDW. Activar `use_remote_estimate 'on'`.

### 08 — BAJO: Nombre de columna con espacio trailing en TBL_TEEL_Usuario

- **Impacto:** La columna `'Identification '` (con espacio) puede causar errores en integraciones sin quoted identifiers.
- **Recomendación:** Renombrar vía `ALTER FOREIGN TABLE` + coordinar con base remota.

## Recomendaciones de optimización

| Área | Recomendación |
|------|----------------|
| **Índices** | TBL_TEEL_Integracion_Actores_Electorales tiene 23+ índices. Evaluar con `pg_stat_user_indexes` qué índices tienen `idx_scan = 0` y eliminarlos. |
| **Foreign Tables FDW** | Configurar `fetch_size = '10000'` y `use_remote_estimate = 'on'` en los servidores FDW. |
| **Arquitectura de refresco** | Migrar a `REFRESH CONCURRENTLY`. Separar: (1) Migración a nuevo proceso: `fn_build_mv_*`. (2) Refresh rutinario: `fn_refresh_all_mv_v9`. |
| **Concurrencia y bloqueos** | Los advisory locks son correctos. Evaluar `lock_timeout` en los SPs en períodos de alta carga. |
| **Monitoreo** | Activar `pg_stat_statements`. Revisar `audit_cron_teel_witnessv2` regularmente para detectar PARTIAL_ERROR o duraciones anómalas. |
| **Operaciones** | Configurar `idle_in_transaction_session_timeout` para prevenir transacciones huérfanas que bloqueen el refresco de MVs. |
