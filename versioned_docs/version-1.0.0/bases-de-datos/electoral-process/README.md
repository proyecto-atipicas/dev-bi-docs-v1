---
sidebar_position: 1
title: db_mirror_witness_v2 — Documentación
---

# db_mirror_witness_v2

**Documentación técnica · Sistema TEEL · Área Business Intelligence — CNE**

Base de datos espejo sobre **Amazon Aurora PostgreSQL 16.8**. Federación de 4 bases de producción · Power BI · Alta concurrencia.

## Resumen

**db_mirror_witness_v2** es una base de datos espejo (mirroring) que corre sobre Amazon Aurora PostgreSQL 16.8 en la región `us-east-1`. Su función principal es agregar, federar y pre-materializar datos provenientes de **4 bases de datos de producción independientes**, actuando como capa analítica centralizada para Power BI y para consultas operacionales de alta concurrencia.

### Datos clave

| Concepto | Valor |
|--------|--------|
| **Motor** | Amazon Aurora PostgreSQL 16.8 |
| **Host** | database-prod-testigos-cluster (us-east-1) |
| **Puerto / SSL** | 5432 · SSL requerido |
| **Extensiones** | `postgres_fdw` · `pg_cron` · `uuid-ossp` |
| **Bases federadas** | 4 (FDW) |
| **Consumidor principal** | Power BI (DirectQuery + Import) |
| **Dominio** | Sistema Electoral TEEL — Colombia |

### Contenido de la documentación

1. [Resumen ejecutivo](./01-resumen-ejecutivo.md)
2. [Arquitectura general](./02-arquitectura.md)
3. [Esquemas de la base de datos](./03-esquemas.md)
4. [Foreign Tables](./04-foreign-tables.md)
5. [Vistas materializadas](./05-vistas-materializadas.md)
6. [Vistas regulares](./06-vistas-regulares.md)
7. [Tablas locales e índices](./07-tablas-locales-indices.md)
8. [Funciones y procedimientos](./08-funciones-procedimientos.md)
9. [Automatización (pg_cron)](./09-pg-cron-automatizacion.md)
10. [Integración Power BI](./10-power-bi.md)
11. [Seguridad y roles](./11-seguridad-roles.md)
12. [Riesgos y recomendaciones](./12-riesgos-recomendaciones.md)
13. [Flujo de datos](./13-flujo-datos.md)
14. [Tipos ENUM](./14-tipos-enum.md)
15. [Glosario](./15-glosario.md)
16. [Checklist operacional](./16-checklist-operacional.md)
17. [Conexión BD vía AWS SSM](./17-ssm-conexion.md)

---
*Dump analizado: 2026-03-02 · CONFIDENCIAL — USO INTERNO*
