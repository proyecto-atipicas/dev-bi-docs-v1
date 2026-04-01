---
sidebar_position: 2
title: "01 Conexion Base de datos BI Desarrollo"
---

# 01 — Resumen

**db_mirror_witness_v2** es una base de datos espejo (mirroring) que corre sobre Amazon Aurora PostgreSQL 16.8 en la región `us-east-1`. Su función principal es agregar, federar y pre-materializar datos provenientes de **4 bases de datos de producción independientes**, actuando como capa analítica centralizada para Power BI y para consultas operacionales de alta concurrencia.

## Datos de conexión y entorno

| Campo | Valor |
|-------|--------|
| **Motor** | Amazon Aurora PostgreSQL 16.8 |
| **Host Cluster** | `44.203.217.178` |
| **Puerto / SSL** | 5436 · SSL requerido |
| **Extensiones clave** | `postgres_fdw` · `pg_cron` · `uuid-ossp` |
| **Dump analizado** | 2026-03-02 20:08:20 → 20:08:49 |
| **Dominio** | Sistema Electoral TEEL — Colombia |
| **Bases federadas** | 4 bases de producción independientes (FDW) |
| **Consumidor principal** | Power BI (DirectQuery + Import) |
| **Roles activos** | postgres · miguel.gomez · fabio_cabrera · juan_morales |

## Guía de conexión PostgreSQL (Desarrollo)

### Parámetros base (remote)

| Campo | Valor |
|-------|--------|
| **Host (endpoint Aurora)** | `44.203.217.178` |
| **Puerto** | `5436` |
| **SSL** | Requerido (`sslmode=require`) |
| **Usuario** | `powerbi_admin` |
