---
sidebar_position: 14
title: "13 — Flujo de Datos"
---

# 13 — Flujo Completo de Datos

1. **Bases de Producción (4 Aurora DBs)** — postgres_fdw (Foreign Tables) · En tiempo real — por red en cada query  
2. **Foreign Tables electoral_process** — fn_build_mv_* / fn_refresh_all_mv_v9 · 5–30 min según volumen  
3. **MV_TBL_TEEL_* electoral_process** — sp_divipole_expandida / sp_integrar_actores / sp_circunscripcion · 5–60 min según volumen  
4. **TBL_TEEL_* public (local físico)** — Power BI Import / DirectQuery · Inmediato — datos ya locales  
5. **Dashboard Power BI** — KPIs de cobertura, acreditación, gestión de testigos · Consumo final del sistema  

## Tabla de configuración: mv_settings

Tabla clave que controla qué proceso electoral está activo para las funciones y vistas parametrizadas:

- `mv_eleccion_id`: UUID del proceso electoral activo.
- `is_active`: boolean — solo un registro puede ser TRUE simultáneamente.

### Cambiar proceso electoral activo

```sql
-- 1. Desactivar proceso anterior
UPDATE electoral_process.mv_settings
SET is_active = false;

-- 2. Activar nuevo proceso
INSERT INTO electoral_process.mv_settings (mv_eleccion_id, is_active)
VALUES ('nuevo-uuid-aqui', true);

-- 3. Regenerar vistas dinámicas
SELECT electoral_process.fn_build_vista_normal_divipole_expandida_v1();
SELECT electoral_process.fn_build_vista_normal_integracion_actores_electorales_v1();

-- 4. Refrescar MVs
SELECT electoral_process.fn_refresh_all_mv_teel_v9();
```
