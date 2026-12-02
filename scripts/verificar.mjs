/**
 * Verificación de "cabe en una pantalla" con emulación real de viewport (Edge o Chrome instalados).
 * Uso:
 *   node scripts/verificar.mjs [baseUrl] [carpetaCapturas]
 * Requiere `puppeteer-core` (npm i -D puppeteer-core). Navegador: variable CHROME_PATH o Edge por defecto.
 *
 * Para cada ruta y tamaño mide:
 *  - desborde horizontal (scrollWidth > ancho)
 *  - scroll vertical del escenario de la estación (no debería haber)
 *  - que los elementos obligatorios estén completos dentro de la pantalla
 */
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const base = process.argv[2] || 'http://localhost:4321';
const out = process.argv[3] || 'docs/capturas';
const browserPath = process.env.CHROME_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const SIZES = [
  [320, 568], [360, 640], [390, 844], [430, 932], [667, 375], [844, 390],
  [768, 1024], [1024, 768], [1366, 768], [1440, 900], [1920, 1080], [2560, 1440],
];
const ROUTES = (process.env.RUTAS || '/,/te-entiendo,/por-donde-empezar,/como-trabajo,/sobre-mi,/donde-atiendo,/contacto,/mapa')
  .split(',');
const REQUIRED = {
  '/': ['.hero-title', '.feel-q', '.bubble', '.hero-cta .btn', '.site-header .btn-wa', '.indicator'],
};

fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({
  executablePath: browserPath,
  headless: true,
  args: ['--hide-scrollbars', '--no-first-run', '--no-default-browser-check'],
  userDataDir: path.join(os.tmpdir(), `mm-verificar-${Date.now()}`),
});
const results = [];

for (const route of ROUTES) {
  for (const [w, h] of SIZES) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: 1, isMobile: w < 768, hasTouch: w < 1024 });
    if (process.env.ESCENARIO) await page.evaluateOnNewDocument((s) => sessionStorage.setItem('mm.sintomas', s), process.env.ESCENARIO);
    await page.goto(base + route, { waitUntil: 'networkidle0' });
    await page.evaluate(() => document.fonts.ready);
    await new Promise((r) => setTimeout(r, 700));
    const m = await page.evaluate((req) => {
      const vw = innerWidth;
      const vh = innerHeight;
      const main = document.querySelector('main');
      const station = document.body.classList.contains('is-station');
      const outside = [];
      for (const sel of req) {
        document.querySelectorAll(sel).forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) return;
          if (r.top < -1 || r.left < -1 || r.bottom > vh + 1 || r.right > vw + 1) outside.push(`${sel} (${Math.round(r.top)},${Math.round(r.bottom)})`);
        });
      }
      return {
        hOverflow: document.documentElement.scrollWidth - vw,
        stageOverflow: station && main ? main.scrollHeight - main.clientHeight : 0,
        pageScroll: station ? document.documentElement.scrollHeight - vh : 0,
        outside,
      };
    }, REQUIRED[route] || ['main h1, main h2:not([hidden] *)', '.indicator']);
    const name = `${route === '/' ? 'hero' : route.slice(1).replace(/\//g, '-')}-${w}x${h}.png`;
    await page.screenshot({ path: path.join(out, name) });
    const ok = m.hOverflow <= 0 && m.stageOverflow <= 1 && m.pageScroll <= 1 && m.outside.length === 0;
    results.push({ route, size: `${w}x${h}`, ok, ...m });
    console.log(`${ok ? 'OK ' : 'MAL'} ${route.padEnd(20)} ${`${w}x${h}`.padEnd(10)} hOverflow=${m.hOverflow} escenario=${m.stageOverflow} scroll=${m.pageScroll} ${m.outside.join(' | ')}`);
    await page.close();
  }
}
await browser.close();
fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify(results, null, 2));
const bad = results.filter((r) => !r.ok);
console.log(`\n${results.length - bad.length}/${results.length} combinaciones sin desbordes.`);
process.exit(bad.length ? 1 : 0);
