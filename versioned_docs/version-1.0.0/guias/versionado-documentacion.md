---
sidebar_position: 2
title: "Versionado de la documentación (Docusaurus)"
---

# Versionado de la documentación (Docusaurus)

El sitio usa el **versionado de docs** de Docusaurus: en la barra superior aparece un selector **similar al de React** para cambiar entre la versión publicada y la rama en desarrollo.

## Cómo se organiza

| Qué | Dónde | URL típica |
|-----|--------|------------|
| **Versión estable** (congelada) | `versioned_docs/version-X.Y.Z/` | La última estable usa el prefijo `/docs/...` (sin número de versión en la URL si es `lastVersion`). Versiones antiguas pueden verse como `/docs/X.Y.Z/...`. |
| **Próxima** (edición actual) | carpeta `docs/` | `/docs/next/...` |

La versión que se considera **última estable** por defecto se define en `docusaurus.config.ts` con `lastVersion`.

## Si la página falla (`Cannot read properties of undefined (reading 'id')`)

Ese mensaje suele venir del componente **`DocItem`**: el tema intenta leer `props.content.metadata.id` y, si **`metadata` llega vacío** (p. ej. recarga rápida con React 19, caché corrupta o un bug puntual del MDX), revienta toda la página.

En este proyecto se aplicó:

1. **`src/theme/DocItem/index.tsx`**: comprobación de `metadata` antes de usarla; si falta, se muestra un aviso en lugar de crashear.
2. **`react` y `react-dom` en 18.3.x** (menos problemas con Docusaurus + MDX que algunas versiones de React 19 en desarrollo).
3. En la barra, el acceso principal usa **`type: 'doc'`** con **`docId: 'intro'`** (en lugar de `docSidebar`).

Después de cambiar dependencias o configuración, ejecutá `npm run clear` y volvé a levantar el sitio (`npm run start` / `npm run build`).

## Crear una nueva versión (por ejemplo `2.0.0`)

Cuando el contenido de `docs/` esté listo para publicarse como snapshot:

```bash
npm run docs:version 2.0.0
```

Eso:

1. Copia el estado actual de `docs/` a `versioned_docs/version-2.0.0/`.
2. Actualiza `versions.json`.
3. Genera el sidebar versionado en `versioned_sidebars/`.

Después seguís editando solo en `docs/` para la **Próxima** versión.

## Notas

- Cada versión duplica archivos: conviene versionar en hitos (releases), no en cada commit.
- Si cambiáis `lastVersion`, revisad que las rutas del footer y enlaces internos sigan siendo válidos.
