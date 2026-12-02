// @ts-check
import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

export default defineConfig({
  // Dominio definitivo: [confirmar]. Se usa para el sitemap, canonical y Open Graph.
  site: env.SITE_URL || 'https://dramoyano.com.ar',
  // Todo el sitio es estático (SSG). Solo /api/contacto corre en el servidor (prerender = false).
  output: 'static',
  // El adaptador solo hace falta al compilar (en `astro dev` el endpoint corre igual sin él).
  adapter: process.argv.includes('dev') ? undefined : netlify(),
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    sitemap({
      filter: (page) => !/\/(gracias|404)(\/|$)/.test(page),
    }),
  ],
  image: {
    // Imágenes que vienen de Sanity: Astro las descarga en el build y genera AVIF/WebP con srcset.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
});
