/**
 * Convierte el contenido semilla (src/data/seed.ts) en un archivo para importar a Sanity.
 *
 *   npm run seed:export
 *   cd studio && npx sanity dataset import seed/seed.ndjson production --missing
 *
 * --missing solo crea lo que falta: si ya importaste y la doctora editó algo, no se pisa.
 * (Con --replace se pisa todo con la semilla: usalo solo si querés volver a empezar.)
 *
 * Las marcas "[validar]" y los "[CORCHETES]" se conservan a propósito: en el Studio
 * muestran qué falta confirmar. El sitio no publica "[validar]".
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { seedDocuments } = await import(pathToFileURL(path.join(root, 'src/data/seed.ts')).href);

// Tipo de cada objeto dentro de las listas (Sanity lo necesita en cada elemento).
const ARRAY_ITEM_TYPE = { steps: 'step', faqs: 'faq', pillars: 'pillar', options: 'option', scenes: 'scene' };

let keySeq = 0;
const newKey = () => `s${(keySeq++).toString(36).padStart(5, '0')}`;

function normalize(value, field) {
  if (Array.isArray(value)) {
    const seen = new Set();
    return value.map((item) => {
      if (!item || typeof item !== 'object') return item;
      const out = normalize(item);
      if (!out._type && ARRAY_ITEM_TYPE[field]) out._type = ARRAY_ITEM_TYPE[field];
      // cada elemento de una lista necesita un _key único dentro de esa lista
      if (!out._key || seen.has(out._key)) out._key = newKey();
      seen.add(out._key);
      return out;
    });
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (v === undefined) continue;
      out[k] = normalize(v, k);
    }
    return out;
  }
  return value;
}

const docs = seedDocuments.map((d) => normalize(structuredClone(d)));

// Control: toda referencia tiene que apuntar a un documento que existe.
const ids = new Set(docs.map((d) => d._id));
const missing = [];
const walk = (v, where) => {
  if (Array.isArray(v)) v.forEach((x) => walk(x, where));
  else if (v && typeof v === 'object') {
    if (v._type === 'reference' && !ids.has(v._ref)) missing.push(`${where} → ${v._ref}`);
    Object.values(v).forEach((x) => walk(x, where));
  }
};
docs.forEach((d) => walk(d, d._id));
if (missing.length) {
  console.error(`Referencias rotas:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}

const outDir = path.join(root, 'studio/seed');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'seed.ndjson');
fs.writeFileSync(outFile, docs.map((d) => JSON.stringify(d)).join('\n') + '\n');

const count = docs.reduce((acc, d) => ((acc[d._type] = (acc[d._type] ?? 0) + 1), acc), {});
console.log(`Listo: ${docs.length} documentos en ${path.relative(root, outFile)}`);
console.log(Object.entries(count).map(([t, n]) => `  ${t}: ${n}`).join('\n'));
