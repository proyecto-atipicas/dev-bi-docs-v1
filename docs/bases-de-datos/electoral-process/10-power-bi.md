---
sidebar_position: 11
title: "10 — Integración Power BI"
---

# 10 — Integración con Power BI

:::danger ADVERTENCIA DirectQuery
Las vistas `VW_TBL_TEEL_Integracion_Actores_Electorales` y `VW_TBL_TEEL_Divipole_Expandida` **NO** deben usarse en DirectQuery. Generan queries que cruzan múltiples Foreign Tables con CTEs anidadas, causando timeouts y alta carga en producción.
:::

## Fuentes de datos recomendadas

| Tabla / Vista | Esquema | Modo | Descripción |
|---------------|---------|------|-------------|
| `TBL_TEEL_Divipole_Expandida` | public | **Import** | Dimensión geográfica: departamentos, municipios, puestos, mesas |
| `TBL_TEEL_Integracion_Actores_Electorales` | public | **Import** | Tabla de hechos principal: todos los actores electorales con estado y ubicación |
| `TBL_TEEL_Circunscripcion_Territorial_Expandida` | public | **Import** | Cruce de circunscripciones por partido y divipole |
| `vw_consolidado_cobertura_mesas` | statistics | **Import** | KPI de cobertura de mesas — fila de resumen |
| `newview` | statistics | **Import** | Resumen de conteos por tipo de actor electoral |
| `dashboard_snapshot` | statistics | **Import** | Histórico de snapshots del dashboard en JSONB |

## Modelo estrella sugerido

- **FACT:** `TBL_TEEL_Integracion_Actores_Electorales` — claves: ID_Divipole_Mesa, ID_Political_Organization
- **DIM:** `TBL_TEEL_Divipole_Expandida` — PK: ID_Divipole_Mesa
- **DIM:** `TBL_TEEL_Circunscripcion_Territorial_Expandida` — PK: (ID_Eleccion, ID_Organizacion_Politica, ID_Divipole)
- **HIST:** `statistics.dashboard_snapshot` — PK: (electionId, createdAt)
