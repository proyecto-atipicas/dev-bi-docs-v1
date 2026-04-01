---
sidebar_position: 8
title: "Cambiar nombre de base de datos por comando (PostgreSQL)"
---

# Cambiar nombre de base de datos por comando (PostgreSQL)

Secuencia típica para **renombrar** una base de datos en PostgreSQL: cerrar conexiones, renombrar y volver a permitir conexiones. Ajustá host, puerto, usuario y nombres de base a tu entorno.

Ejemplo (referencia):

```bash
psql -h 44.203.217.178 -p 5436 -U postgres -d postgres \
  -c "ALTER DATABASE db_mirror_witness_v2 WITH ALLOW_CONNECTIONS false;" \
  -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='db_mirror_witness_v2' AND pid <> pg_backend_pid();" \
  -c "ALTER DATABASE db_mirror_witness_v2 RENAME TO db_mirror_witness_v2_backup_atipicas;" \
  -c "ALTER DATABASE db_mirror_witness_v2_backup_atipicas WITH ALLOW_CONNECTIONS true;"
```

**Notas:**

- `ALLOW_CONNECTIONS false` evita nuevas sesiones mientras se terminan las activas.
- `pg_terminate_backend` fuerza el cierre de backends conectados a esa base (excepto la sesión actual).
- El nombre nuevo en `RENAME TO` debe ser único en el clúster.
