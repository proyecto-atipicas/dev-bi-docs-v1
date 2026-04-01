---
sidebar_position: 4
title: "04 — Conexión Base de datos APP Producción"
---

# 04 — CLUSTER APP PROD

Conexión a la base de datos de **aplicación en producción** (Aurora PostgreSQL) mediante **AWS SSM Session Manager** (port forwarding). El endpoint remoto es el cluster `database-prod-testigos-cluster`.

::::danger Credenciales
No escribas contraseñas en este repositorio. Guarda el usuario y la contraseña en **KeePassXC** (o el vault acordado por el equipo) y en [03 — Usuarios y credenciales](./03-users.md) deja solo **referencias**, no secretos.
::::

## Datos de conexión (resumen)

| Campo | Valor |
|-------|--------|
| **Motor** | Amazon Aurora PostgreSQL |
| **Host remoto (RDS)** | `database-prod-testigos-cluster.cluster-c4pyasay6pj9.us-east-1.rds.amazonaws.com` |
| **Puerto remoto** | `5432` |
| **Puerto local (túnel SSM)** | `5436` → equivale a `127.0.0.1:5436` |
| **SSL** | Requerido (`sslmode=require`) |
| **Usuario** | `powerbi_admin` |
| **Contraseña** | Ver entrada en KeePassXC / gestor de secretos (no documentar aquí) |
| **Región AWS** | `us-east-1` |
| **Instancia SSM (bastion)** | `i-02aa4717bbfd101b6` |

Tras levantar el túnel, el cliente debe apuntar a **`host=127.0.0.1`** y **`port=5436`**.

## AWS SSM — Linux / macOS / WSL (bash)

Forma legible (multilínea):

```bash
aws ssm start-session \
  --target i-02aa4717bbfd101b6 \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --region us-east-1 \
  --parameters '{"host":["database-prod-testigos-cluster.cluster-c4pyasay6pj9.us-east-1.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5436"]}'
```

Misma orden en una sola línea:

```bash
aws ssm start-session --target i-02aa4717bbfd101b6 --document-name AWS-StartPortForwardingSessionToRemoteHost --region us-east-1 --parameters '{"host":["database-prod-testigos-cluster.cluster-c4pyasay6pj9.us-east-1.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5436"]}'
```

Deja la sesión abierta; el túnel queda en **`127.0.0.1:5436`**.

## AWS SSM — Windows (PowerShell)

Usa la **misma** cadena JSON en `--parameters` que en bash (mismo host, `5432` remoto, `5436` local):

```powershell
aws ssm start-session `
  --target i-02aa4717bbfd101b6 `
  --document-name AWS-StartPortForwardingSessionToRemoteHost `
  --region us-east-1 `
  --parameters '{"host":["database-prod-testigos-cluster.cluster-c4pyasay6pj9.us-east-1.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5436"]}'
```

> Si copias el JSON desde otro editor, verifica que las comillas dobles sigan siendo válidas en PowerShell.

## Conectar con `psql` (ejemplo)

Sustituye `<dbname>` por la base que necesites:

```bash
psql "host=127.0.0.1 port=5436 user=powerbi_admin dbname=<dbname> sslmode=require"
```

`psql` pedirá la contraseña (o usa `.pgpass` / variables de entorno de forma segura, sin commitear valores).

## Verificación mínima

```sql
SELECT version();
SELECT current_database();
SELECT now();
```

## Detener el túnel

`Ctrl+C` en la terminal o ventana donde corre `aws ssm start-session`.
