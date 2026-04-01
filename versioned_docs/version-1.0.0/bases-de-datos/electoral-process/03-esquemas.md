---
sidebar_position: 4
title: "03 — Esquemas de la Base de Datos"
---

# 03 — Esquemas de la Base de Datos

## Esquemas principales

### electoral_process (esquema operacional central)

- Todas las Foreign Tables que federan datos de producción
- Vistas materializadas (MV) como cache local
- Vistas regulares (VW) con lógica de negocio compleja
- Tablas de auditoría de jobs de refresco
- Tabla de configuración `mv_settings`
- Funciones y procedimientos de construcción/refresco

### public (capa de consumo Power BI)

- `TBL_TEEL_Divipole_Expandida` — puestos × mesas
- `TBL_TEEL_Circunscripcion_Territorial_Expandida`
- `TBL_TEEL_Integracion_Actores_Electorales`
- 35+ índices optimizados para Power BI

### statistics (analítica y reporting)

- `dashboard_snapshot` — JSONB histórico
- `vw_consolidado_cobertura_mesas`
- `vw_production_resoluciones_credenciales`
- `newview` — resumen rápido de actores

## Esquemas snapshot (historial de simulacros)

| Esquema | Fecha del simulacro | Contenido |
|---------|---------------------|-----------|
| `snapshot_simulacro1316_19012026` | 13–16 Ene 2026 | Copia de Foreign Tables + MV de Credencial, Divipole_Expandida, Integracion_Actores, Usuario |
| `snapshot_simulacro2830_29012026` | 28–30 Ene 2026 | Copia completa de todas las TBL_TEEL_* de producción |
| `snapshot_simulacro5feb026_05022026` | 5 Feb 2026 | Copia completa con datos completos del simulacro (incluye TBL_TEEL_Eleccion, Electoral_Actor, etc.) |

Generados mediante `fn_snapshot_foreign_tables_teel_v1(p_snapshot_schema)` que itera sobre todas las Foreign Tables y las copia a un esquema destino.

:::info NOTA CRÍTICA
En este sistema, "tablas de producción" equivale exactamente a las Foreign Tables en `electoral_process`. No existen datos propios de escritura en este esquema (excepto auditoría y mv_settings).
:::
