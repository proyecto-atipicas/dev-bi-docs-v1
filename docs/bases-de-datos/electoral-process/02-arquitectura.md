---
sidebar_position: 3
title: "02 — Arquitectura General"
---

# 02 — Arquitectura General

## Diagrama de capas funcionales

La base opera en **5 capas claramente diferenciadas:**

| Capa | Nombre | Descripción | Objetos |
|------|--------|-------------|---------|
| **1** | Producción (Remota) | 4 bases Aurora en el mismo cluster, accedidas vía postgres_fdw | 4 × FDW Servers + Foreign Tables |
| **2** | Federación `electoral_process` | Foreign Tables exponen datos de producción como tablas locales virtuales | 17+ Foreign Tables TBL_TEEL_* |
| **3** | Transformación / Cache `electoral_process` | Vistas materializadas y vistas normales que consolidan y filtran datos | 4 MV + 6 VW |
| **4** | Espejo local `public` | Tablas físicas locales cargadas por stored procedures, consumidas por Power BI | 3 tablas TBL_TEEL_* con 35+ índices |
| **5** | Analítica `statistics` | Vistas agregadas + snapshots JSONB para dashboards históricos | dashboard_snapshot + 3 vistas |

Flujo: **Producción → Federación → Transformación/Cache → Espejo local → Analítica.**

## Servidores FDW (bases de producción)

Todos los servidores apuntan al mismo cluster Aurora en `us-east-1`, con SSL obligatorio. El usuario de conexión es `powerbi_admin`.

| Servidor FDW | Base de datos remota | Datos que expone |
|--------------|----------------------|------------------|
| `server_witness_parameters` | `DB_Pro415_TestigosV2_Parametros` | Configuración electoral: Divipole, Circunscripciones, Comisiones, Organizaciones, Elecciones, Tipo de comisión |
| `server_witness_witnesses` | `DB_Pro415_TestigosV2_Testigos` | Testigos de mesa, testigos de comisión, actores electorales, resoluciones, estado testigo |
| `server_witness_users` | `DB_Pro415_TestigosV2_Usuarios` | Usuarios del sistema (TBL_TEEL_Usuario, TBL_TEEL_Tipo_Usuario) |
| `server_witness_documents` | `DB_Pro415_TestigosV2_Documentos` | Credenciales: imágenes, QR, resoluciones emitidas |

:::danger RIESGO
La credencial de `powerbi_admin` está embebida en texto plano en el DDL (USER MAPPING). Se debe rotar inmediatamente y gestionar vía **AWS Secrets Manager**.
:::
