// @ts-check
import { defineConfig, sessionDrivers } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import sitemap from '@astrojs/sitemap';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

export default defineConfig({
  // Dominio definitivo. Se usa para el sitemap, canonical y Open Graph.
  site: env.SITE_URL || 'https://dramoyanomariaeugenia.com.ar',
  // Todo el sitio es estático (SSG), servido por un Cloudflare Worker.
  output: 'static',
  adapter: cloudflare({
    // Las imágenes se optimizan al compilar (gratis, sin depender de Cloudflare Images).
    imageService: 'compile',
  }),
  // El sitio no usa sesiones: con esto Cloudflare no crea una base KV que no haría falta.
  session: { driver: sessionDrivers.memory() },
  trailingSlash: 'never',
  // CSS dentro del HTML: la página se dibuja sin esperar otro archivo (PageSpeed: solicitudes que bloquean)
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (page) => !/\/404(\/|$)/.test(page),
    }),
  ],
  image: {
    // Imágenes que vienen de Sanity: Astro las descarga en el build y genera AVIF/WebP con srcset.
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  devToolbar: { enabled: false },
});
