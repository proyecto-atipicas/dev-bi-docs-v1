---
sidebar_position: 10
title: "09 — Automatización (pg_cron)"
---

# 09 — Automatización con pg_cron

La base utiliza `pg_cron` para programar el refresco periódico de las MVs y la sincronización de las tablas locales. Los jobs se registran en `cron.job`.

| Job inferido | Función/Procedimiento | Frecuencia sugerida | Tabla de auditoría |
|--------------|------------------------|---------------------|---------------------|
| Refresco MV electoral_process | `fn_refresh_all_mv_teel_v9()` | Cada 5–15 min (período electoral) | `audit_cron_teel_witnessv2` |
| Sync Divipole Expandida | `sp_divipole_expandida()` | Cada 30–60 min | `audit_cron_teel_witnessv2_procedure` |
| Sync Circunscripción Expandida | `sp_circunscripcion_territorial_expandida()` | Cada 30–60 min | `audit_cron_teel_witnessv2_procedure` |
| Sync Integracion Actores | `sp_integrar_actores_electorales_X2()` | Cada 5–15 min | `audit_cron_teel_witnessv2_procedure` |

## Diagnóstico pg_cron

```sql
-- Jobs activos
SELECT jobid, schedule, command, active FROM cron.job;

-- Historial de ejecuciones
SELECT * FROM cron.job_run_details
ORDER BY start_time DESC LIMIT 50;

-- Estado de auditoría de MVs
SELECT * FROM electoral_process.audit_cron_teel_witnessv2
ORDER BY start_time DESC LIMIT 10;

-- Auditoría de SPs
SELECT * FROM electoral_process.audit_cron_teel_witnessv2_procedure
ORDER BY fecha_inicio DESC LIMIT 20;
```
