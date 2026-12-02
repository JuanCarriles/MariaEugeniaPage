/**
 * Genera los íconos del sitio a partir del logo de la doctora (public/img/logo1.png).
 * Uso: node scripts/iconos.mjs  — volver a correrlo si cambia el logo.
 */
import sharp from 'sharp';

const SRC = 'public/img/logo1.png';
const PAPEL = '#FFFBFD';
const NUBE = '#F6CFE2';

// recorta el borde transparente para que el círculo llene el cuadro
const logo = await sharp(SRC).trim().toBuffer();

const square = (size, pad = 0, background = { r: 0, g: 0, b: 0, alpha: 0 }) => {
  const inner = Math.round(size * (1 - pad * 2));
  return sharp(logo)
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .extend({
      top: Math.floor((size - inner) / 2),
      bottom: Math.ceil((size - inner) / 2),
      left: Math.floor((size - inner) / 2),
      right: Math.ceil((size - inner) / 2),
      background,
    });
};

// pestaña del navegador
await square(32).png().toFile('public/favicon-32.png');
await square(48).png().toFile('public/favicon-48.png');
// iPhone (fondo opaco: iOS pinta de negro lo transparente)
await square(180, 0.06, PAPEL).flatten({ background: PAPEL }).png().toFile('public/apple-touch-icon.png');
// Android / manifiesto
await square(192, 0.04).png().toFile('public/icon-192.png');
// cabecera y pie (2× para pantallas densas)
await square(112).webp({ quality: 90 }).toFile('public/img/logo-112.webp');
await square(112).png().toFile('public/img/logo-112.png');

// imagen para compartir (1200×630): logo al centro sobre rosa nube
const ogLogo = await square(300).png().toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 4, background: NUBE } })
  .composite([{ input: ogLogo, top: 165, left: 450 }])
  .flatten({ background: NUBE })
  .png()
  .toFile('public/og-default.png');

console.log('Íconos generados.');
