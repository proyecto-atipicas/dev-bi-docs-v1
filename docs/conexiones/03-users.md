---
sidebar_position: 3
title: "03 — Usuarios y credenciales"
---

# 03 — Usuarios y credenciales

Esta página centraliza **qué usuarios existen** y **dónde se gestiona cada secreto** (contraseñas, claves, tokens) para las distintas bases de datos y entornos. Sirve como índice operativo para el equipo de BI.

::::danger No guardar contraseñas en texto plano en Git
Este repositorio es **público o compartido** en la práctica: cualquier credencial escrita aquí queda en el historial de commits. **No documentes contraseñas reales** en este archivo.

- Usa **referencias** (nombre del secreto en AWS Secrets Manager, vault interno, gestor de equipos).
- Si alguna credencial llegó a subirse por error: **rótala de inmediato** y elimínala del historial según el procedimiento de seguridad de la organización.
::::

## Plantilla (rellenar por entorno)

| Entorno | Motor / host (referencia) | Base de datos (`dbname`) | Usuario | Rol / uso | Dónde está el secreto | Notas |
|---------|---------------------------|--------------------------|---------|-----------|------------------------|-------|
| *Ej.: DEV* | Ver [01 — Desarrollo](./01-database-bi-dev.md) | `db_mirror_witness_v2` | `powerbi_admin` | Lectura / FDW | `SecretId` en Secrets Manager | Solo placeholder |
| *Ej.: PROD* | Ver [02 — Producción](./02-database-bi-prod.md) | … | … | … | … | … |

## Bases FDW (referencia de nombres)

Los nombres lógicos de las bases remotas federadas suelen ser (ajusta si cambian en tu entorno):

| Base remota |
|-------------|
| `DB_Pro415_TestigosV2_Parametros` |
| `DB_Pro415_TestigosV2_Testigos` |
| `DB_Pro415_TestigosV2_Usuarios` |
| `DB_Pro415_TestigosV2_Documentos` |

Para el detalle de arquitectura FDW, ver [Arquitectura general](../bases-de-datos/electoral-process/02-arquitectura.md).

## Cómo documentar bien (sin filtrar secretos)

1. **Usuario**: nombre exacto en PostgreSQL (como aparece en `pg_roles` o en el cliente).
2. **Secreto**: solo el **identificador** (por ejemplo ARN o nombre en Secrets Manager), nunca el valor.
3. **Rotación**: fecha o ticket de última rotación si aplica.
4. **Contacto**: quién autoriza acceso (área / rol).

Cuando tengáis la tabla definitiva por entorno, sustituir las filas de ejemplo por filas reales **sin contraseñas**.
