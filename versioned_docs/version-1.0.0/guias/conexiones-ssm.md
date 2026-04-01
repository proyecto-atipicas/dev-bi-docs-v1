---
sidebar_position: 5
title: "Guía — Conexión SSM (Session Manager)"
---

# Guía — Conexión con AWS Systems Manager (SSM)

Esta página describe cómo preparar tu equipo y usar **AWS Systems Manager Session Manager** para abrir un **túnel TCP** (port forwarding) hacia un host interno —por ejemplo **Amazon RDS/Aurora PostgreSQL**— a través de una instancia EC2 que tenga el **SSM Agent** y conectividad hacia la base de datos.

Los comandos concretos por entorno (BI, APP, etc.) están en cada documento de conexión; aquí va la **instalación, configuración y buenas prácticas** comunes.

## Qué necesitas entender

| Concepto | Rol |
|----------|-----|
| **AWS CLI** | Herramienta de línea de comandos para llamar a la API de AWS (`aws ssm start-session`, etc.). |
| **Session Manager Plugin** | Complemento que la CLI usa para sesiones interactivas y **port forwarding**. Sin él, `start-session` suele fallar. |
| **Documento SSM** | Para tunelizar a un host remoto se usa `AWS-StartPortForwardingSessionToRemoteHost`. |
| **Target (`--target`)** | ID de la instancia EC2 (por ejemplo `i-0abc...`) que actúa como “salto” y debe poder alcanzar el endpoint RDS en red. |
| **Puerto local** | Puerto en tu máquina (`127.0.0.1`) donde escuchas; el cliente (p. ej. `psql`) se conecta ahí. |

Documentación oficial (instalación plugin): [Install the Session Manager plugin for the AWS CLI](https://docs.aws.amazon.com/systems-manager/latest/userguide/session-manager-working-with-install-plugin.html).

Documentación oficial (AWS CLI): [Installing or updating the latest version of the AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html).

## Requisitos previos (lado AWS)

1. **Permisos IAM** en tu usuario/rol para, como mínimo, iniciar sesión SSM hacia el target (p. ej. `ssm:StartSession` y políticas asociadas al recurso/documento que use el equipo).
2. La instancia **`--target`** debe estar **gestionada por SSM** (agente instalado y en línea en Systems Manager).
3. Esa instancia debe tener **ruta de red** al host remoto (RDS) y puerto (p. ej. `5432`).

Si algo falla con “AccessDenied” o “Target not connected”, es tema de **IAM/SSM en la cuenta**, no del cliente en tu laptop.

---

## 1. Instalar AWS CLI v2

Comprueba si ya lo tienes:

```bash
aws --version
```

Debería mostrar algo como `aws-cli/2.x.x`.

### Linux

- Opciones habituales: paquete del distribuidor, **snap**, o instalador oficial “bundle” descargado desde AWS.
- En **WSL** (Windows) se trata como Linux: instala dentro de la distro que uses (Ubuntu, etc.).

Sigue la guía oficial según tu distribución: [Install the AWS CLI on Linux](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html).

### macOS

- Instalador `.pkg` oficial, o **Homebrew**: `brew install awscli` (según versión disponible en el tap).

Guía: [Install the AWS CLI on macOS](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html).

### Windows

- Instalador **MSI** de AWS CLI v2, o gestores como **winget** si lo usáis internamente.

Guía: [Install the AWS CLI on Windows](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html).

Abre **PowerShell** o **CMD** y verifica:

```powershell
aws --version
```

---

## 2. Instalar el Session Manager Plugin

Es el paso que muchas veces falta: sin el plugin, `aws ssm start-session` puede responder que no encuentra el binario del plugin.

### Linux

Instalación según distro (paquete `.deb` / `.rpm` o instrucciones del enlace oficial). Tras instalar:

```bash
session-manager-plugin --version
```

### macOS

Con Homebrew suele ser:

```bash
brew install --cask session-manager-plugin
session-manager-plugin --version
```

(Alternativa: instalador manual desde la documentación de AWS.)

### Windows

Instalador **MSI** del Session Manager Plugin (misma página de documentación de AWS). Luego en PowerShell:

```powershell
session-manager-plugin --version
```

Si el comando no se reconoce, revisa que el directorio del plugin esté en el **PATH** del sistema.

---

## 3. Configurar credenciales AWS en tu equipo

### Perfil por defecto

```bash
aws configure
```

Te pedirá:

- **AWS Access Key ID** y **Secret Access Key** (si usáis usuarios IAM con claves), o
- En entornos corporativos a veces se usa **AWS SSO** / roles asumidos (entonces el flujo es `aws sso login` y perfiles en `~/.aws/config`).

Archivos típicos:

- `~/.aws/credentials` — claves (si aplica).
- `~/.aws/config` — región por defecto, perfiles, SSO.

### Región

Para estas bases suele usarse `us-east-1`. Puedes fijarla en `aws configure` o pasar `--region us-east-1` en cada comando.

### Usar un perfil concreto

```bash
export AWS_PROFILE=nombre-del-perfil
```

En Windows PowerShell:

```powershell
$env:AWS_PROFILE = "nombre-del-perfil"
```

### Comprobar que la sesión funciona

```bash
aws sts get-caller-identity
```

Debe devolver **Account**, **UserId** y **Arn** sin error.

---

## 4. Comando de port forwarding (patrón general)

Documento estándar para tunelizar hacia un **host remoto** (no solo al propio EC2):

- `--document-name AWS-StartPortForwardingSessionToRemoteHost`

Parámetros en JSON (los valores son ejemplos):

```bash
aws ssm start-session \
  --target i-XXXXXXXXXXXXXXXXX \
  --document-name AWS-StartPortForwardingSessionToRemoteHost \
  --region us-east-1 \
  --parameters '{"host":["ENDPOINT-RDS.region.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5436"]}'
```

| Parámetro | Significado |
|-----------|-------------|
| `host` | Endpoint DNS del RDS/Aurora (desde la perspectiva de la instancia SSM). |
| `portNumber` | Puerto del motor en el remoto (PostgreSQL suele ser `5432`). |
| `localPortNumber` | Puerto en **tu** máquina (`127.0.0.1`). Debe estar libre. |

Una vez activo el túnel, el cliente se conecta a `host=127.0.0.1` y `port=<localPortNumber>`.

**Una sola línea** (misma orden):

```bash
aws ssm start-session --target i-XXXXXXXXXXXXXXXXX --document-name AWS-StartPortForwardingSessionToRemoteHost --region us-east-1 --parameters '{"host":["ENDPOINT-RDS.region.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5436"]}'
```

### Windows (PowerShell)

En PowerShell la continuación de línea es el **acento grave** `` ` `` (backtick), no `\`:

```powershell
aws ssm start-session `
  --target i-XXXXXXXXXXXXXXXXX `
  --document-name AWS-StartPortForwardingSessionToRemoteHost `
  --region us-east-1 `
  --parameters '{"host":["ENDPOINT-RDS.region.rds.amazonaws.com"],"portNumber":["5432"],"localPortNumber":["5436"]}'
```

Mantén el JSON entre **comillas simples** `'...'` para que PowerShell no rompa las comillas internas. Si pegas desde Word/Outlook, revisa comillas “tipográficas”.

### CMD (Windows)

En **cmd.exe** suele ser más simple usar el comando en **una sola línea** (misma cadena `--parameters` que arriba).

---

## 5. Uso del túnel con el cliente (p. ej. PostgreSQL)

1. Deja **abierta** la terminal donde corre `aws ssm start-session` (el túnel muere si cierras el proceso).
2. En **otra** terminal, conecta el cliente al puerto local:

```bash
psql "host=127.0.0.1 port=5436 user=TU_USUARIO dbname=TU_DB sslmode=require"
```

La contraseña no debe ir en la documentación del repo; gestionarla con KeePassXC o el vault del equipo (ver [03 — Usuarios y credenciales](../conexiones/03-users.md)).

---

## 6. Cerrar la sesión

- `Ctrl+C` en la ventana donde está `start-session`.

---

## 7. Problemas frecuentes

| Síntoma | Qué revisar |
|---------|-------------|
| `session-manager-plugin` no encontrado | Instalar el plugin y comprobar `PATH`. |
| `aws: command not found` | AWS CLI no instalado o no en `PATH`. |
| `AccessDeniedException` / permisos | IAM, políticas de SSM y recurso `target`. |
| Target “not connected” / offline | SSM Agent en la instancia, rol de instancia, conectividad a los endpoints SSM. |
| `address already in use` | Cambiar `localPortNumber` a otro puerto libre. |
| Conexión a RDS rechazada | Security group del RDS, que el **salto EC2** pueda llegar al puerto del motor; el túnel solo llega hasta donde la red permite. |

---

## 8. Dónde están los comandos por producto

- [01 — BI Desarrollo](../conexiones/01-database-bi-dev.md)
- [02 — BI Producción](../conexiones/02-database-bi-prod.md)
- [04 — APP Producción](../conexiones/04-database-app-prod.md)

Esta guía no sustituye las políticas de seguridad internas de la organización; si dudas de permisos o datos sensibles, valida con el área de infraestructura o seguridad.

---

## Anexo — Manual oficial

- [Manual de configuración - System Manager AWS](/documents/Manual%20de%20configuraci%C3%B3n%20-%20System%20Manager%20AWS.pdf)
