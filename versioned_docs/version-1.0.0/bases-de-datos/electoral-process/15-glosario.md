---
sidebar_position: 16
title: "15 — Glosario"
---

# 15 — Glosario de Términos

| Término | Definición |
|---------|------------|
| **TEEL** | Sistema de Testigos Electorales — nombre del sistema de gestión de actores electorales de Colombia. |
| **Divipole** | División Político Electoral — unidad geográfica mínima del sistema electoral colombiano (departamento + municipio + zona + puesto + mesa). |
| **Testigo de Mesa** | Persona designada por un partido político para fiscalizar el conteo de votos en una mesa específica. |
| **Testigo de Comisión** | Persona designada para comisiones escrutadoras a nivel auxiliar, municipal, zonal, general o CNE. |
| **Actor Electoral** | Categoría general: incluye testigos, auditores y observadores electorales. |
| **Electoral Actor (TBL)** | Registro específico de auditores y observadores nacionales/internacionales en el sistema. |
| **Circunscripción Territorial** | División geográfica que define el ámbito de competencia de una organización política. |
| **ID_Eleccion** | UUID que identifica un proceso electoral específico. Clave de partición lógica en toda la base. |
| **MV (Materialized View)** | Vista materializada — resultado de una consulta almacenado físicamente, actualizable bajo demanda. |
| **FDW** | Foreign Data Wrapper — mecanismo PostgreSQL para acceder a datos de servidores remotos como si fueran tablas locales. |
| **Foreign Table** | Tabla virtual en este servidor que mapea a una tabla real en un servidor remoto vía FDW. |
| **Advisory Lock** | Lock de aplicación gestionado por el usuario en PostgreSQL — no bloquea tablas, previene ejecuciones paralelas. |
| **pg_cron** | Extensión de PostgreSQL que ejecuta comandos SQL según un schedule tipo cron. |
| **comp (hash)** | Campo MD5 calculado sobre todos los campos de un registro — usado como clave de idempotencia en los SPs de sync. |
| **Aurora PostgreSQL** | Motor de base de datos relacional de AWS compatible con PostgreSQL, con storage distribuido y alta disponibilidad. |
| **Simulacro** | Ejercicio previo al día de elecciones donde se prueba el sistema con datos reales. Los snapshots conservan el estado del sistema en esos momentos. |
