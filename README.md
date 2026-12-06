# MariaEugeniaPage

Sitio de marca personal de la **Dra. María Eugenia Moyano** (tocoginecóloga, MP 9275, Tucumán): un recorrido guiado estilo Prezi sobre "una laguna con islas unidas por un hilo".

- **Stack:** Astro 6 (SSG) + Sanity (opcional) + Cloudflare Workers (solo el formulario corre en servidor).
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
| `npm run build` | Build para producción (adaptador de Cloudflare) |
| `npm run preview` | Sirve el build en el runtime de Cloudflare, como en producción |
| `npm run check` | Chequeo de tipos de Astro |
| `node scripts/iconos.mjs` | Regenera favicon, ícono de iPhone/Android, logo de cabecera e imagen para compartir a partir de `public/img/logo1.png` |
| `node scripts/verificar.mjs` | Verifica que cada estación entre en pantalla en 12 tamaños (necesita `puppeteer-core` y Edge o Chrome) |

## Variables de entorno

Ver [`.env.example`](.env.example): `SITE_URL`, `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`, `SANITY_READ_TOKEN`, `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `PUBLIC_META_PIXEL_ID`.

## Contenido con Sanity

El panel de contenido (Sanity Studio) está en `studio/`. Ahí la doctora edita textos, tratamientos, consultorios, notas del blog y testimonios. Lo que no se puede crear ni borrar desde el Studio (las estaciones y las páginas únicas) existe en el código.

**Primera vez**

1. Instalá el Studio: `cd studio && npm install`.
2. Copiá `studio/.env.example` como `studio/.env` y completá `SANITY_STUDIO_PROJECT_ID` (está en sanity.io/manage) y el dataset.
3. Iniciá sesión: `npx sanity login`.
4. Cargá el contenido inicial (lo que hoy está en `src/data/seed.ts`):
   ```bash
   cd ..                      # raíz del proyecto
   npm run seed:export        # genera studio/seed/seed.ndjson
   cd studio
   npx sanity dataset import seed/seed.ndjson production --missing
   ```
   `--missing` solo crea lo que falta: no pisa lo que ya se haya editado. Las marcas `[validar]` y `[CORCHETES]` se importan a propósito, para que en el Studio se vea qué falta confirmar.
5. Probalo en tu máquina: `npm run dev` (abre en http://localhost:3333).
6. Publicalo para la doctora: `npm run deploy` (queda en `https://dra-moyano.sanity.studio`; el nombre se cambia con `SANITY_STUDIO_HOST`). Después la invitás desde sanity.io/manage → *Members*.

**Tratamientos:** al publicar uno nuevo aparece solo en todo el sitio: su página, su pelotita en el inicio (en el orden del campo "Orden") y su islita en el mapa. No hay límite de cantidad; hasta 10 se ven holgados.

**En el sitio** (variables de compilación en Cloudflare y en `.env`): `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET` y `SANITY_READ_TOKEN` (token con permiso *Viewer*, sanity.io/manage → *API → Tokens*). **El token hace falta aunque el dataset sea público:** los documentos del sitio tienen IDs con punto (`station.inicio`) y Sanity no los muestra sin token. Si el build no ve estaciones (dataset vacío o falta el token), el sitio usa la semilla y lo avisa en el registro del build.

**Para que cada publicación actualice el sitio:** en Cloudflare, *Settings → Builds → Deploy hooks*, creá un hook y copiá la URL. En sanity.io/manage → *API → Webhooks*, creá un webhook con esa URL, método `POST`, para crear, actualizar y borrar.

## Publicar en Cloudflare

El sitio se publica como un **Worker** de Cloudflare: las páginas son archivos estáticos y solo `/api/contacto` corre en el servidor. El plan gratuito alcanza (permite uso comercial).

1. En [dash.cloudflare.com](https://dash.cloudflare.com): **Workers & Pages → Create → Import a repository**, conectá GitHub y elegí este repositorio.
2. **Nombre del proyecto:** `mariaeugeniapage` (tiene que coincidir con `name` en `wrangler.jsonc`).
3. **Build command:** `npm run build` · **Deploy command:** `npx wrangler deploy`.
4. **Variables de compilación** (*Build variables*), se usan al compilar:
   - `NODE_VERSION` = `22`
   - `SITE_URL` (dominio definitivo)
   - `PUBLIC_SANITY_PROJECT_ID`, `PUBLIC_SANITY_DATASET`, `SANITY_READ_TOKEN` (cuando esté Sanity)
   - `PUBLIC_META_PIXEL_ID` (opcional)
5. **Secretos del Worker** (*Settings → Variables and Secrets*), se leen en cada envío del formulario:
   - `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM` — cargalos como tipo **Secret**.
6. Deploy. Desde ahí, cada `git push` a `main` publica solo, y cada rama tiene su vista previa.
7. **Dominio:** *Settings → Domains & Routes → Add → Custom domain*. Si el dominio es `.com.ar`, en NIC Argentina delegalo a los servidores DNS que te indica Cloudflare.
8. **Email:** en Resend verificá el dominio y cargá en Cloudflare DNS los registros que te pide.

Para probar el formulario en local con `npm run preview`, poné las claves en `dist/server/.dev.vars` (no se sube a git). Con `npm run dev` alcanza con `.env`.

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

- Webhook de Sanity → *deploy hook* de Cloudflare (para que cada publicación reconstruya el sitio).
- Verificación completa (todas las estaciones, Lighthouse, contraste) y capturas en `docs/capturas`.
- Confirmar con la doctora las frases de pacientes marcadas con `[validar]` (la marca no se publica; al confirmarlas, borrarla).
- Fotos de la doctora (los marcadores describen cada foto necesaria) y datos entre [CORCHETES].
