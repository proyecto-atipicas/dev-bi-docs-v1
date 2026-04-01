---
sidebar_position: 9
title: "08 — Funciones y Procedimientos"
---

# 08 — Funciones y Procedimientos Almacenados

## Funciones de construcción de Materialized Views

Cada función sigue el patrón: `DROP MV → CREATE WITH NO DATA → CREATE INDEXES → REFRESH`.

:::danger RIESGO CRÍTICO
Las funciones `fn_build_mv_credencial_v1`, `fn_build_mv_divipole_expandida_v2` y `fn_build_mv_integracion_actores_electorales_v3` tienen el ID de elección **HARDCODEADO** como `'fa56623a-3336-4949-b807-d44925e620e3'`. Al iniciar un nuevo proceso electoral, estas funciones DEBEN actualizarse manualmente.
:::

| Función | MV que construye | Filtro elección | Observación |
|---------|------------------|-----------------|-------------|
| `fn_build_mv_credencial_v1()` | MV_TBL_TEEL_Credencial | **Hardcodeado** | UUID fijo. Al cambiar elección requiere reescribir la función |
| `fn_build_mv_divipole_expandida_v2()` | MV_TBL_TEEL_Divipole_Expandida | **Hardcodeado** | Usa generate_series en la MV. DROP en CASCADE puede afectar dependientes |
| `fn_build_mv_integracion_actores_electorales_v3()` | MV_TBL_TEEL_Integracion_Actores_Electorales | **Hardcodeado** | Función más costosa. UNION ALL de 3 FTs con múltiples JOINs |
| `fn_build_mv_users_v1()` | MV_TBL_TEEL_Usuario | Sin filtro | Incluye todos los procesos electorales históricos |
| `fn_build_vista_normal_divipole_expandida_v1()` | VW_TBL_TEEL_Divipole_Expandida | **mv_settings** | Correctamente parametrizado. Modelo a seguir |
| `fn_build_vista_normal_integracion_actores_electorales_v1()` | VW_TBL_TEEL_Integracion_Actores_Electorales | **mv_settings** | Correctamente parametrizado con `format() + %L` |

## fn_refresh_all_mv_teel_v9() — Refresco paralelo

Función de orquestación que refresca las 4 MVs en **paralelo** usando `pg_background_launch`:

- Advisory lock con key `987654321` — previene ejecuciones concurrentes
- Lanza REFRESH de cada MV en proceso background independiente
- Espera resultados con `pg_background_result()` — detecta errores parciales
- Registra auditoría completa en `audit_cron_teel_witnessv2` con status `EN_PROCESO → OK/PARTIAL_ERROR`
- `pg_advisory_unlock` en bloque EXCEPTION — garantiza liberación del lock ante errores

:::warning DEPENDENCIA
Requiere la extensión `pg_background`. Verificar que esté instalada en el cluster Aurora.
:::

## fn_snapshot_foreign_tables_teel_v1(p_snapshot_schema)

Función genérica y paramétrica que itera sobre TODAS las Foreign Tables con prefijo `TBL_TEEL_` y las copia a un esquema destino.

```sql
-- Crear snapshot con nombre descriptivo
SELECT electoral_process.fn_snapshot_foreign_tables_teel_v1(
  'snapshot_elecciones_20260316'
);
```

:::tip Buenas prácticas
Llamar con un nombre de esquema descriptivo que incluya fecha para trazabilidad completa.
:::

## Procedimientos de sincronización (public)

Los 3 procedimientos siguen un patrón uniforme de sincronización idempotente por hash MD5:

| Procedimiento | Tabla destino | Lock Key | Mecanismo |
|---------------|---------------|----------|-----------|
| `sp_divipole_expandida(p_lote_size)` | TBL_TEEL_Divipole_Expandida | 123457 | Temp table → HASH index → DELETE no existentes → CURSOR WITH HOLD → INSERT por lotes → COMMIT → ANALYZE |
| `sp_circunscripcion_territorial_expandida()` | TBL_TEEL_Circunscripcion_Territorial_Expandida | 123458 | Misma lógica. Fuente: VW_TBL_TEEL_Circunscripcion_Territorial |
| `sp_integrar_actores_electorales_X2()` | TBL_TEEL_Integracion_Actores_Electorales | Implícito | Misma lógica. Fuente: VW o MV de integración |
| `sp_truncar_tablas_teel()` | Las 3 tablas public | Sin lock | TRUNCATE simple para reset completo |
