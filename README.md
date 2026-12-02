# MariaEugeniaPage

Sitio de marca personal de la **Dra. María Eugenia Moyano** (tocoginecóloga, MP 9275, Tucumán): un recorrido guiado estilo Prezi sobre "una laguna con islas unidas por un hilo".

- **Stack:** Astro 6 (SSG) + Sanity (opcional) + Netlify (solo el formulario corre en servidor).
- **Diseño y decisiones:** ver [`docs/`](docs/) (etapa 1: experiencia; etapa 3: wireframes).

## Instalar y correr

Requiere Node 22.12 o superior.

```bash
npm install
cp .env.example .env   # completar lo que haga falta
npm run dev            # http://localhost:4321
```

Sin variables de Sanity, el sitio usa el contenido semilla de `src/data/seed.ts` (todo el texto del brief; lo pendiente está entre [CORCHETES]).

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build estático para producción (adaptador Netlify) |
| `npm run check` | Chequeo de tipos de Astro |
| `node scripts/iconos.mjs` | Regenera favicon, ícono de iPhone/Android, logo de cabecera e imagen para compartir a partir de `public/img/logo1.png` |
| `node scripts/verificar.mjs` | Verifica que cada estación entre en pantalla en 12 tamaños (necesita `puppeteer-core` y Edge o Chrome) |

## Variables de entorno

Ver [`.env.example`](.env.example): `SITE_URL`, `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`, `SANITY_READ_TOKEN`, `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `PUBLIC_META_PIXEL_ID`.

## Estructura

```
src/
  data/seed.ts        contenido semilla (misma forma que los documentos de Sanity)
  lib/                contenido, geometría de la laguna, WhatsApp, Portable Text
  scripts/            cámara (canvas), recorrido, personalización, medición
  pages/              7 estaciones + mapa + páginas de profundidad + /api/contacto
  components/         cabecera, indicador, mapa, tarjetas, etc.
  styles/             tokens y estilos globales
public/fonts/         Fredoka, Playpen Sans y Mynerve (OFL, subconjunto latino)
docs/                 propuesta de experiencia y wireframes
```

## Pendiente

- Studio de Sanity (`studio/`) con los schemas y la importación de la semilla.
- Webhook de Sanity → build hook de Netlify.
- Verificación completa (todas las estaciones, Lighthouse, contraste) y capturas en `docs/capturas`.
- Confirmar con la doctora las frases de pacientes marcadas con `[validar]` (la marca no se publica; al confirmarlas, borrarla).
- Fotos de la doctora (los marcadores describen cada foto necesaria) y datos entre [CORCHETES].
