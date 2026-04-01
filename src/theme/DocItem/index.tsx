import React from 'react';
import {HtmlClassNameProvider} from '@docusaurus/theme-common';
import {DocProvider} from '@docusaurus/plugin-content-docs/client';
import DocItemMetadata from '@theme/DocItem/Metadata';
import DocItemLayout from '@theme/DocItem/Layout';
import type {Props} from '@theme/DocItem';

/**
 * Parche defensivo: el tema por defecto usa `props.content.metadata.id` sin comprobar.
 * En algunos entornos (p. ej. React 19 + recarga rápida) o rutas anómalas, `metadata`
 * puede llegar undefined y rompe toda la página con:
 * "Cannot read properties of undefined (reading 'id')".
 */
export default function DocItem(props: Props): React.ReactNode {
  const metadata = props.content?.metadata;
  const id = metadata?.id ?? 'unknown';
  const docHtmlClassName = `docs-doc-id-${id}`;
  const MDXComponent = props.content;

  if (!metadata) {
    return (
      <div className="container margin-vert--lg">
        <div className="alert alert--danger" role="alert">
          <strong>Error al cargar el documento.</strong>
          <p>
            No se recibió <code>metadata</code> desde el cargador MDX. Probá{' '}
            <code>npm run clear</code> y volvé a ejecutar <code>npm run start</code>.
          </p>
          <p>
            Si el problema continúa, revisá que el archivo tenga front matter válido
            (bloque <code>---</code> al inicio).
          </p>
        </div>
      </div>
    );
  }

  return (
    <DocProvider content={props.content}>
      <HtmlClassNameProvider className={docHtmlClassName}>
        <DocItemMetadata />
        <DocItemLayout>
          <MDXComponent />
        </DocItemLayout>
      </HtmlClassNameProvider>
    </DocProvider>
  );
}
