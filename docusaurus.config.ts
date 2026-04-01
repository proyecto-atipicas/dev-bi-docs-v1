import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'Documentación Business Intelligence',
  tagline: 'Área Business Intelligence — CNE · Sistema Electoral',
  favicon: 'img/favicon.ico',

  url: 'https://your-docusaurus-site.example.com',
  baseUrl: '/',

  organizationName: 'cne',
  projectName: 'docs-bussines-intelligent',

  onBrokenLinks: 'throw',

  i18n: {
    defaultLocale: 'es',
    locales: ['es'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          routeBasePath: 'docs',
          /** Versión estable por defecto en `/docs/...` (la carpeta `docs/` es la rama “Próxima” en `/docs/next/...`). */
          lastVersion: '1.0.0',
          /** Etiquetas del selector de versiones (navbar). */
          versions: {
            current: {
              label: 'Próxima',
              path: 'next',
            },
            '1.0.0': {
              label: '1.0.0',
            },
          },
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'BI — CNE',
      logo: {
        alt: 'Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'doc',
          docId: 'intro',
          position: 'left',
          label: 'Documentación',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentación',
          items: [
            {
              label: 'Introducción',
              to: '/docs/intro',
            },
            {
              label: 'Bases de datos',
              to: '/docs/bases-de-datos/electoral-process/',
            },
            {
              label: 'Visor de Resoluciones CNE',
              to: '/docs/aplicaciones/visor-resoluciones-cne',
            },
          ],
        },
      ],
      copyright: `CNE — Documentación Business Intelligence · ${new Date().getFullYear()}`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
