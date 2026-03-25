---
sidebar_position: 18
title: "17 — Conexión BD vía AWS SSM"
---

# 17 — Conexión BD vía AWS SSM (Port Forwarding)

## Objetivo

Conectar de forma segura desde tu equipo a la base de datos del sistema `db_mirror_witness_v2` usando **AWS Systems Manager (SSM) Session Manager** con **port forwarding**.

## Prerrequisitos

1. Tener **AWS CLI v2** configurado (`aws configure`) con el perfil/credenciales correctos.
2. Permisos IAM para ejecutar:
   - `ssm:StartSession`
   - acceso al **target** (instancia) y al documento `AWS-StartPortForwardingSessionToRemoteHost`
3. El target (`--target`) debe tener **SSM Agent** habilitado y acceso de red hacia el host remoto del motor PostgreSQL (puerto `5432`).

## Comando SSM (crea el túnel local)

Este comando abre un túnel desde `localhost:5442` hacia el host remoto `prod-testigos-v2-powerbi-svless...` en el puerto `5432`.

```bash
aws ssm start-session \
  --target i-02aa4717bbfd101b6 \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --region us-east-1 \
  --parameters '{"host":["prod-testigos-v2-powerbi-svless.cluster-c4pyasay6pj9.us-east-1.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5442"]}'
```

Notas:

- La sesión SSM se mantiene “abierta” en la terminal. **No cierres esa terminal**.
- El port forwarding queda disponible localmente en **`127.0.0.1:5442`**.

## Conectar con PostgreSQL (ejemplo con `psql`)

En una **segunda terminal**, conéctate usando el puerto local del túnel:

```bash
psql "host=127.0.0.1 port=5442 user=powerbi_admin dbname=postgres sslmode=require"
```

Si no conoces el `dbname`:

- Conéctate a `postgres` (si tu usuario lo permite) y lista las bases con `\l`.
- Luego ajusta el `dbname` según corresponda al entorno/uso.

## Conectar con un cliente (ej. `pgAdmin`)

Configura en el cliente:

- `Host`: `127.0.0.1`
- `Port`: `5442`
- `User`: `powerbi_admin`
- `SSL mode`: `require` (o equivalente en tu herramienta)

## Detener la conexión

Para cerrar el túnel:

- Pulsa `Ctrl+C` en la terminal donde corre `aws ssm start-session`.

## Seguridad (recordatorio)

- El túnel es local: usa `127.0.0.1` desde el mismo equipo donde ejecutaste `start-session`.
- No publiques el comando/valores sensibles (si llegaran a variar por usuario/proceso).

