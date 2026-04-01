---
sidebar_position: 1
title: "01 — TOP 5 PAÍSES: TESTIGOS PRINCIPALES"
---

# 01 — TOP 5 PAÍSES: TESTIGOS PRINCIPALES

```sql
-- ============================================================
--  TOP 5 PAÍSES: TESTIGOS PRINCIPALES
--  Elección : 038b4775-d84f-446f-a874-df69386d6a63
--  Schema   : report.* (mirror local)
--  Fix      : WHERE consolidado al final del FROM+JOIN
--             Schema corregido: report (no analytics)
--  Índices  : idx_integracion_eleccion_tipo          → filtro Tipo_Testigo
--             idx_divipole_expandida_uid             → join (ID_Eleccion, ID_Divipole_Mesa)
-- ============================================================
SELECT
    COALESCE(UPPER(TRIM(d."Des_Pais")), '⚠ SIN PAÍS REGISTRADO')  AS pais,
    COUNT(*)                                                         AS total_testigos_principales,
    ROUND(
        COUNT(*) * 100.0
        / NULLIF(SUM(COUNT(*)) OVER (), 0),
        2
    )                                                             AS pct_sobre_total
FROM analytics."VW_TBL_TEEL_Integracion_Actores_Electorales_Congreso8marzo"  AS i
INNER JOIN report."TBL_TEEL_Divipole_Expandida"          AS d
        ON d."ID_Divipole_Mesa" = i."ID_Divipole_Mesa"
       AND d."ID_Eleccion"      = i."ID_Eleccion"
WHERE
    i."ID_Eleccion"   = '038b4775-d84f-446f-a874-df69386d6a63'  -- filtro de partición
    AND i."Tipo_Testigo" = 'TESTIGO PRINCIPAL'                   -- filtro de alta selectividad
GROUP BY
    UPPER(TRIM(d."Des_Pais"))
ORDER BY
    total_testigos_principales DESC
LIMIT 7;
```

