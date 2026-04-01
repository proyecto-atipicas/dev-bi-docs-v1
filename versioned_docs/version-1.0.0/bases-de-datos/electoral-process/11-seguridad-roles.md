---
sidebar_position: 12
title: "11 — Seguridad y Roles"
---

# 11 — Seguridad y Gestión de Roles

:::danger HALLAZGO CRÍTICO
La contraseña del usuario `powerbi_admin` aparece en texto plano en el DDL para los 4 USER MAPPING. Acciones requeridas: (1) Rotar credencial inmediatamente. (2) Migrar a AWS Secrets Manager. (3) Restringir SELECT sobre pg_user_mappings.
:::

## Roles

| Rol | Tipo | Descripción | Permisos |
|-----|------|-------------|----------|
| **postgres** | Superusuario / DBA | Propietario de todos los objetos. No debe usarse para operaciones rutinarias. | Todos los esquemas, propietario objetos |
| **miguel.gomez** | Developer / Analista Senior | Acceso completo. Usa para desarrollo, análisis y conexión Power BI avanzada. | public — FULL, electoral_process — FULL |
| **fabio_cabrera** | Analista (Read-Only) | Solo lectura sobre tablas del esquema electoral_process. Sin acceso a public. | electoral_process — SELECT |
| **juan_morales** | Operador DML | Puede insertar/actualizar/borrar. Usado para procesos de sincronización y carga. | electoral_process — DML, public — DML |
| **powerbi_admin** | Usuario FDW remoto | Usuario en los servidores FDW remotos. Sus credenciales están en los USER MAPPING. | Bases remotas — **⚠ Contraseña expuesta** |
