---
sidebar_position: 7
title: "06 — Vistas Regulares"
---

# 06 — Vistas Regulares (Views)

:::danger BUG OPERACIONAL
`VW_TBL_TEEL_Integracion_Actores_Electorales` tiene IDs de elección hardcodeados en el WHERE. Al cambiar de proceso electoral, la vista **no refleja los nuevos datos** hasta ser recreada manualmente.
:::

| Vista | Fuente(s) | Propósito | Riesgo rendimiento |
|-------|-----------|-----------|--------------------|
| `VW_TBL_TEEL_Divipole_Expandida` | TBL_TEEL_Divipole (FT) | Vista dinámica. Generada por `fn_build_vista_normal_divipole_expandida_v1()` leyendo ID activo de mv_settings | **ALTO** — Cada query hace full scan de FT + generate_series |
| `VW_TBL_TEEL_Integracion_Actores_Electorales` | Múltiples FT | Vista dinámica de integración. Incluye 2 CTEs (dvpl_muni, dvpl_depa) que hacen GROUP BY sobre VW_Divipole | **MUY ALTO** — CTE sobre CTE sobre FT. Evitar en DirectQuery |
| `VW_TBL_TEEL_Credencial` | TBL_TEEL_Credencial (FT) | Vista con DISTINCT ON para deduplicación de credenciales | MEDIO |
| `VW_TBL_TEEL_Circunscripcion_Territorial` | TBL_TEEL_Circunscripcion (FT) | Vista de circunscripciones con lógica expandida | MEDIO |
| `VW_TBL_TEEL_Organizacion_Politica` | TBL_TEEL_Organizacion_Politica (FT) | Vista directa de organizaciones políticas | BAJO |
| `VW_TBL_TEEL_Usuario` | TBL_TEEL_Usuario (FT) | Vista con campo calculado `key = ID_Usuario \|\| '_' \|\| ID_Eleccion` | BAJO |
