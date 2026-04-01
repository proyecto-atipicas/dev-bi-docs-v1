---
sidebar_position: 2
title: "02 Conexion Base de datos BI Produccion"
---

# 02 — Resumen

**db_mirror_witness_v2** es una base de datos espejo (mirroring) que corre sobre Amazon Aurora PostgreSQL 16.8 en la región `us-east-1`. Su función principal es agregar, federar y pre-materializar datos provenientes de **4 bases de datos de producción independientes**, actuando como capa analítica centralizada para Power BI y para consultas operacionales de alta concurrencia.

## Datos de conexión y entorno

| Campo | Valor |
|-------|--------|
| **Motor** | Amazon Aurora PostgreSQL 16.8 |
| **Host Cluster** | `localhost` |
| **Puerto / SSL** | 5442 · SSL requerido |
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
| **Host (endpoint Aurora)** | `database-prod-testigos-cluster.cluster-c4pyasay6pj9.us-east-1.rds.amazonaws.com` |
| **Puerto** | `5432` |
| **SSL** | Requerido (`sslmode=require`) |
| **Usuario** | `powerbi_admin` |

### Conexión segura con AWS SSM (port forwarding)

Ejecuta esto en **una terminal** (mantén la terminal abierta):

```bash
aws ssm start-session \
  --target i-02aa4717bbfd101b6 \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --region us-east-1 \
  --parameters '{"host":["prod-testigos-v2-powerbi-svless.cluster-c4pyasay6pj9.us-east-1.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5442"]}'
```

Con esto quedará disponible el túnel local en:

- `127.0.0.1:5442`

### Conectar con `psql` (ejemplos por `dbname`)

En **otra terminal**, usa `host=127.0.0.1` y el puerto del túnel (`5442`).

> Recomendación: si no usas `.pgpass`, `psql` te solicitará la contraseña; evita pegar credenciales en comandos cuando sea posible.

1. **Base espejo (mirroring)**: `db_mirror_witness_v2`

```bash
psql "host=127.0.0.1 port=5442 user=powerbi_admin dbname=db_mirror_witness_v2 sslmode=require"
```

2. **FDW #1 (Parámetros)**: `DB_Pro415_TestigosV2_Parametros`

```bash
psql "host=127.0.0.1 port=5442 user=powerbi_admin dbname=DB_Pro415_TestigosV2_Parametros sslmode=require"
```

3. **FDW #2 (Testigos)**: `DB_Pro415_TestigosV2_Testigos`

```bash
psql "host=127.0.0.1 port=5442 user=powerbi_admin dbname=DB_Pro415_TestigosV2_Testigos sslmode=require"
```

4. **FDW #3 (Usuarios)**: `DB_Pro415_TestigosV2_Usuarios`

```bash
psql "host=127.0.0.1 port=5442 user=powerbi_admin dbname=DB_Pro415_TestigosV2_Usuarios sslmode=require"
```

5. **FDW #4 (Documentos)**: `DB_Pro415_TestigosV2_Documentos`

```bash
psql "host=127.0.0.1 port=5442 user=powerbi_admin dbname=DB_Pro415_TestigosV2_Documentos sslmode=require"
```

### Verificación mínima

Ejecuta estas consultas para confirmar conectividad:

```sql
SELECT version();
SELECT current_database();
SELECT now();
```

## Propósito y justificación arquitectónica

La arquitectura de federación + espejo resuelve tres necesidades críticas:

- **Aislamiento de producción:** Power BI y análisis pesados no tocan directamente las bases transaccionales.
- **Consolidación:** Los datos de testigos de mesa, comisiones, actores electorales y credenciales viven en microservicios separados y deben unificarse.
- **Rendimiento analítico:** Las Materialized Views y las tablas locales sincronizadas permiten respuesta en milisegundos para dashboards de alta concurrencia.

:::danger IMPACTO CRÍTICO
Cualquier degradación en la conectividad con los 4 servidores FDW impacta directamente el pipeline de datos y la disponibilidad del dashboard electoral.
:::
