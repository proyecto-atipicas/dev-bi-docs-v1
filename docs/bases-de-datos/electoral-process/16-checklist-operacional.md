---
sidebar_position: 17
title: "16 — Checklist Operacional"
---

# 16 — Checklist Operacional

## 16.1 Inicio de nuevo proceso electoral

- [ ] Insertar nuevo registro en `electoral_process.mv_settings` con el nuevo UUID de elección e `is_active = true`.
- [ ] Ejecutar `fn_build_vista_normal_divipole_expandida_v1()` para regenerar VW con el nuevo ID.
- [ ] Ejecutar `fn_build_vista_normal_integracion_actores_electorales_v1()` para regenerar VW de actores.
- [ ] Actualizar las 3 funciones `fn_build_mv_*` para usar el nuevo UUID (o migrarlas a mv_settings).
- [ ] Ejecutar `fn_refresh_all_mv_teel_v9()` para popular las MVs con datos del nuevo proceso.
- [ ] Ejecutar los 3 SPs de sincronización para poblar las tablas `public`.
- [ ] Verificar en `audit_cron_teel_witnessv2` que todos los procesos terminaron en estado `OK`.
- [ ] Refrescar datasets de Power BI.

## 16.2 Verificación de salud del sistema

- [ ] Verificar conectividad FDW: `SELECT * FROM electoral_process."TBL_TEEL_Eleccion" LIMIT 1;`
- [ ] Verificar estado de auditoría: `SELECT * FROM electoral_process.audit_cron_teel_witnessv2 ORDER BY start_time DESC LIMIT 10;`
- [ ] Verificar jobs pg_cron: `SELECT jobid, schedule, command, active FROM cron.job;`
- [ ] Verificar conteo de actores: `SELECT COUNT(*) FROM public."TBL_TEEL_Integracion_Actores_Electorales";`
- [ ] Verificar conteo de mesas: `SELECT COUNT(*) FROM public."TBL_TEEL_Divipole_Expandida";`
