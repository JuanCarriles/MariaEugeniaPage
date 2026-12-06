/**
 * Geometría de "la laguna": islas, hilo y desvíos.
 * La usan el mapa SVG (servidor, funciona sin JS) y la cámara en <canvas> (cliente),
 * así los dos dibujan exactamente las mismas formas.
 */

export type IslandColor = 'nube' | 'papel' | 'agua' | 'profunda';

export interface IslandInput {
  id: string;
  path: string;
  title: string;
  kind: 'station' | 'page';
  order?: number;
  color: IslandColor;
  x: number; // 0–100, en la orientación horizontal
  y: number; // 0–100
  branchFrom?: string;
}

export interface Island extends IslandInput {
  cx: number;
  cy: number;
  r: number;
  level: 'station' | 'page' | 'islet';
  blob: string;
}

export interface Segment {
  d: string;
  pts: [number, number][]; // p0, c1, c2, p1
  length: number;
}

export interface WorldLayout {
  w: number;
  h: number;
  orientation: Orientation;
  islands: Island[];
  stations: Island[];
  thread: Segment[];
  branches: { d: string; from: string; to: string }[];
}

export type Orientation = 'landscape' | 'portrait';

export const WORLD = { w: 3000, h: 2200 } as const;

export const ISLAND_FILL: Record<IslandColor, string> = {
  nube: '#F6CFE2',
  papel: '#FFFBFD',
  agua: '#CFEDEC',
  profunda: '#2A6F66',
};
export const LAGOON = '#B8DFDC';
export const INK = '#3A1F33';
export const THREAD = '#2A6F66';
export const PAPER = '#FFFBFD';

const RADIUS = { station: 150, page: 100, islet: 58 } as const;
/** Fracción del radio que la forma irregular garantiza cubrir (para que la isla llene la pantalla). */
export const BLOB_MIN = 0.93;

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;

/** Curva cerrada suave (Catmull-Rom → Bézier) por los puntos dados. */
function closedCurve(points: [number, number][]) {
  const n = points.length;
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}

function blobPath(id: string, cx: number, cy: number, r: number) {
  const rand = rng(hash(id));
  const n = 9;
  const pts: [number, number][] = [];
  const offset = rand() * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = offset + (i / n) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    const rr = r * (0.97 + rand() * 0.09);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return closedCurve(pts);
}

function bezierLength(p: [number, number][]) {
  let len = 0;
  let prev = p[0];
  for (let i = 1; i <= 40; i++) {
    const t = i / 40;
    const mt = 1 - t;
    const x = mt ** 3 * p[0][0] + 3 * mt * mt * t * p[1][0] + 3 * mt * t * t * p[2][0] + t ** 3 * p[3][0];
    const y = mt ** 3 * p[0][1] + 3 * mt * mt * t * p[1][1] + 3 * mt * t * t * p[2][1] + t ** 3 * p[3][1];
    len += Math.hypot(x - prev[0], y - prev[1]);
    prev = [x, y];
  }
  return len;
}

export function layoutWorld(input: IslandInput[], orientation: Orientation): WorldLayout {
  const portrait = orientation === 'portrait';
  const w = portrait ? WORLD.h : WORLD.w;
  const h = portrait ? WORLD.w : WORLD.h;
  const byId = new Map(input.map((i) => [i.id, i]));

  const islands: Island[] = input.map((i) => {
    const lx = (i.x / 100) * WORLD.w;
    const ly = (i.y / 100) * WORLD.h;
    const cx = portrait ? ly : lx;
    const cy = portrait ? lx : ly;
    const parent = i.branchFrom ? byId.get(i.branchFrom) : undefined;
    const level = i.kind === 'station' ? 'station' : parent?.kind === 'page' ? 'islet' : 'page';
    const r = RADIUS[level];
    return { ...i, cx, cy, r, level, blob: blobPath(i.id, cx, cy, r) };
  });

  const stations = islands
    .filter((i) => i.kind === 'station')
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  // Hilo principal: Catmull-Rom por los centros de las estaciones, un segmento por tramo.
  const P = stations.map((s) => [s.cx, s.cy] as [number, number]);
  const thread: Segment[] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] ?? P[i];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[i + 2] ?? P[i + 1];
    const k = 0.18;
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
    const pts: [number, number][] = [p1, c1, c2, p2];
    thread.push({
      d: `M${f(p1[0])} ${f(p1[1])}C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`,
      pts,
      length: bezierLength(pts),
    });
  }

  const byLaidId = new Map(islands.map((i) => [i.id, i]));
  const branches = islands
    .filter((i) => i.branchFrom && byLaidId.has(i.branchFrom))
    .map((i) => {
      const p = byLaidId.get(i.branchFrom!)!;
      const mx = (p.cx + i.cx) / 2;
      const my = (p.cy + i.cy) / 2;
      const dx = i.cx - p.cx;
      const dy = i.cy - p.cy;
      const bend = 0.16;
      const qx = mx - dy * bend;
      const qy = my + dx * bend;
      return { d: `M${f(p.cx)} ${f(p.cy)}Q${f(qx)} ${f(qy)} ${f(i.cx)} ${f(i.cy)}`, from: p.id, to: i.id };
    });

  return { w, h, orientation, islands, stations, thread, branches };
}

/**
 * Dónde van las islitas de los tratamientos, debajo de la isla "Tratamientos" (coordenadas 0–100,
 * orientación horizontal). En zigzag: dos columnas, o tres si son más de 6. Sirve para cualquier
 * cantidad; hasta 10 quedan holgadas (con más, se acercan entre sí).
 */
export function treatmentIsletSpots(n: number): { x: number; y: number }[] {
  const cols = n <= 6 ? 2 : 3;
  const xs = cols === 2 ? [82, 94] : [80, 88, 96];
  const rows = Math.ceil(n / cols);
  const top = 29;
  const bottom = 60; // más abajo está la isla de "Abordaje integral"
  const stagger = 0.45; // las columnas pares bajan medio piso
  const step = Math.min(10, (bottom - top) / Math.max(rows - 1 + stagger, 1));
  return Array.from({ length: n }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return { x: xs[col], y: top + row * step + (col % 2 ? step * stagger : 0) };
  });
}

/** Isla que corresponde a una ruta (las notas del blog viven en la isla del blog). */
export function islandForPath(islands: { id: string; path: string }[], pathname: string) {
  const clean = pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  const exact = islands.find((i) => i.path === clean);
  if (exact) return exact;
  const prefix = islands
    .filter((i) => i.path !== '/' && clean.startsWith(i.path + '/'))
    .sort((a, b) => b.path.length - a.path.length)[0];
  return prefix;
}
