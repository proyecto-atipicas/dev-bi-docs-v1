---
sidebar_position: 2
title: "01 — Resumen Ejecutivo"
---

# 01 — Resumen Ejecutivo

**db_mirror_witness_v2** es una base de datos espejo (mirroring) que corre sobre Amazon Aurora PostgreSQL 16.8 en la región `us-east-1`. Su función principal es agregar, federar y pre-materializar datos provenientes de **4 bases de datos de producción independientes**, actuando como capa analítica centralizada para Power BI y para consultas operacionales de alta concurrencia.

## Datos de conexión y entorno

| Campo | Valor |
|-------|--------|
| **Motor** | Amazon Aurora PostgreSQL 16.8 |
| **Host Cluster** | `database-prod-testigos-cluster.cluster-c4pyasay6pj9.us-east-1.rds.amazonaws.com` |
| **Puerto / SSL** | 5432 · SSL requerido |
| **Extensiones clave** | `postgres_fdw` · `pg_cron` · `uuid-ossp` |
| **Dump analizado** | 2026-03-02 20:08:20 → 20:08:49 |
| **Dominio** | Sistema Electoral TEEL — Colombia |
| **Bases federadas** | 4 bases de producción independientes (FDW) |
| **Consumidor principal** | Power BI (DirectQuery + Import) |
| **Roles activos** | postgres · miguel.gomez · fabio_cabrera · juan_morales |

## Propósito y justificación arquitectónica

La arquitectura de federación + espejo resuelve tres necesidades críticas:

- **Aislamiento de producción:** Power BI y análisis pesados no tocan directamente las bases transaccionales.
- **Consolidación:** Los datos de testigos de mesa, comisiones, actores electorales y credenciales viven en microservicios separados y deben unificarse.
- **Rendimiento analítico:** Las Materialized Views y las tablas locales sincronizadas permiten respuesta en milisegundos para dashboards de alta concurrencia.

:::danger IMPACTO CRÍTICO
Cualquier degradación en la conectividad con los 4 servidores FDW impacta directamente el pipeline de datos y la disponibilidad del dashboard electoral.
:::
