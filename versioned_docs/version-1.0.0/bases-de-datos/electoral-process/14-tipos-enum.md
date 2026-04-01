---
sidebar_position: 15
title: "14 — Tipos ENUM"
---

# 14 — Tipos Enumerados (ENUMs)

Definidos en los esquemas `public` y `statistics` (duplicados para soporte de snapshots):

| Tipo ENUM | Esquemas | Valores |
|-----------|----------|---------|
| `TBL_TEEL_Eleccion_estado_enum` | public, statistics | `activa` · `inactiva` · `finalizada` · `eliminada` |
| `TBL_TEEL_Eleccion_redondeo_enum` | public, statistics | `Arriba` · `Abajo` |
| `TBL_TEEL_Eleccion_redondeo_exterior_enum` | public, statistics | `Arriba` · `Abajo` |
| `TBL_TEEL_Eleccion_redondeo_nacional_enum` | public, statistics | `Arriba` · `Abajo` |
| `TBL_TEEL_Eleccion_redondeo_orga_poli_exterior_enum` | public, statistics | `Arriba` · `Abajo` |

Los ENUMs controlan el comportamiento de redondeo en el cálculo de cupos de testigos por tipo de organización política y ámbito (nacional/exterior).
