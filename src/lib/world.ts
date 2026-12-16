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
  /** Ubicación automática alrededor de su isla madre (x e y se ignoran). La usan los tratamientos. */
  auto?: boolean;
}

export interface Island extends IslandInput {
  /** De qué isla sale su línea punteada (en las automáticas, la vecina más cercana hacia la madre). */
  linkFrom?: string;
  /** Dónde va su etiqueta: debajo (lo normal) o al costado (las islitas automáticas, en lista). */
  labelSide?: LabelSide;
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
  /** Ancho de mapa (px) desde el que se muestran las etiquetas de las islitas. */
  isletLabelsFrom: number;
}

export type Orientation = 'landscape' | 'portrait';
export type LabelSide = 'below' | 'right' | 'left';

/** Separación entre la isla y su etiqueta, en unidades del mapa (la usa WorldMap.astro). */
export const LABEL_GAP = 26;
export const LABEL_SIDE_GAP = 18;

export const WORLD = { w: 3000, h: 2200 } as const;

/** Alto (px) de la línea "Tocá una isla para ir." que va arriba del mapa en /mapa. */
export const MAP_HINT_H = 30;
/** Alto mínimo (px) del lugar del mapa en /mapa (el min-height de .map-stage). */
export const MAP_MIN_H = 180;
/** Separación (px) entre el mapa y la lista de nombres de las islitas. */
export const LEGEND_GAP = 12;

/** Islitas (tratamientos) agrupadas por su isla madre, en el orden del mapa. */
export function isletGroups(L: WorldLayout) {
  const groups: { mother: Island; items: Island[] }[] = [];
  for (const i of L.islands) {
    if (i.level !== 'islet') continue;
    const mother = L.islands.find((m) => m.id === i.branchFrom);
    if (!mother) continue;
    let g = groups.find((x) => x.mother === mother);
    if (!g) groups.push((g = { mother, items: [] }));
    g.items.push(i);
  }
  return groups;
}

/** Lugar (px) que se reserva para la lista de nombres de las islitas cuando sus etiquetas no entran
    en el mapa (mapas chicos): debajo del mapa vertical (alto) o al costado del horizontal (ancho).
    Incluye la separación. Lo usan WorldMap.astro y la cámara, así los dos encuadran igual. */
export function legendReserve(L: WorldLayout): number {
  const groups = isletGroups(L);
  if (!groups.length) return 0;
  const chip = (t: string) => t.length * 7.4 + 34; // texto de 12 px + punto + relleno
  const head = (t: string) => t.length * 7.8 + 10;
  if (L.orientation === 'landscape') {
    const wid = Math.max(...groups.flatMap((g) => [head(g.mother.title), ...g.items.map((i) => chip(i.title))]));
    return Math.ceil(wid + LEGEND_GAP);
  }
  // Vertical: renglones de 320 px (el celular más angosto), con el nombre de la madre al principio.
  const ROW = 320;
  const ROW_H = 28;
  const GAP = 6;
  let rows = 0;
  for (const g of groups) {
    rows++;
    let x = head(g.mother.title);
    for (const i of g.items) {
      const w = chip(i.title);
      if (x + GAP + w > ROW) {
        rows++;
        x = w;
      } else x += GAP + w;
    }
  }
  return Math.ceil(LEGEND_GAP + rows * ROW_H + (rows - 1) * GAP + 8); // + 8: lugar para la sombra
}

/** Alto (px) de la lista en su forma compacta: un solo renglón que se desliza de costado (con la separación). */
export const LEGEND_COMPACT = LEGEND_GAP + 30;

/** Si en un lugar de W × H px para el mapa (sin la línea de arriba) las etiquetas de las islitas no
    entran y por eso va la lista aparte: cuando el mapa, ocupando todo el lugar, queda más chico que
    el ancho para el que se ubicaron las etiquetas. Misma cuenta que las reglas de WorldMap.astro. */
export function legendShown(L: WorldLayout, W: number, H: number): boolean {
  if (!legendReserve(L)) return false;
  const F = L.isletLabelsFrom;
  return W < F || H < F / (L.w / L.h);
}

/** Lugar (px) que ocupa la lista cuando se muestra. En el mapa vertical, el que sobra debajo del mapa
    a todo el ancho, entre la forma compacta y la lista completa: así la lista nunca achica el mapa más
    de lo necesario. En el horizontal, el ancho de la columna. */
export function legendSpace(L: WorldLayout, W: number, H: number): number {
  const R = legendReserve(L);
  if (L.orientation === 'landscape') return R;
  return Math.min(R, Math.max(LEGEND_COMPACT, H - (W * L.h) / L.w));
}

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

const RADIUS = { station: 150, page: 100, islet: 44 } as const;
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

/* ── Islas automáticas (tratamientos) ──
   Se arman como una lista que cuelga de su isla madre: pelotitas en columna, cada una con su etiqueta
   al costado, en el mismo orden que en el sitio. La lista entera se ubica en el lugar libre más
   cercano a la madre (de preferencia debajo), sin pisar islas, etiquetas ni el hilo del recorrido.
   Si en una columna no entran, se reparten en dos o más. Sirve para cualquier cantidad.
   Las etiquetas se miden para un ancho de mapa en pantalla: primero el más chico (celular); si así no
   entran limpias, para uno más grande, y en mapas más chicos que ese las etiquetas de las islitas se
   ocultan (WorldMap.astro). En mapas más grandes que el medido, sobra aire. */
export const LABEL_FRAMES = { landscape: [600, 680, 740, 780], portrait: [330, 400, 480, 560, 720] } as const; // px

type Box = { l: number; t: number; r: number; b: number };
const overlaps = (a: Box, b: Box) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

/** Cajas guardadas en una grilla, para contar choques mirando solo las cercanas. */
function boxIndex(cell = 240) {
  const cells = new Map<number, Box[]>();
  const keys = (b: Box) => {
    const out: number[] = [];
    for (let x = Math.floor(b.l / cell); x <= Math.floor(b.r / cell); x++)
      for (let y = Math.floor(b.t / cell); y <= Math.floor(b.b / cell); y++) out.push((x + 64) * 4096 + (y + 64));
    return out;
  };
  return {
    add(...boxes: Box[]) {
      for (const b of boxes) for (const key of keys(b)) (cells.get(key) ?? cells.set(key, []).get(key)!).push(b);
    },
    /** Cuántas cajas distintas toca alguna de `qs`. */
    hits(...qs: Box[]) {
      const seen = new Set<Box>();
      for (const q of qs) for (const key of keys(q)) for (const b of cells.get(key) ?? []) if (overlaps(q, b)) seen.add(b);
      return seen.size;
    },
  };
}

function labelSize(title: string, level: string, k: number) {
  const islet = level === 'islet';
  const font = islet ? 11 : 12.5; // px, como en el mapa chico
  return { w: (title.length * font * (islet ? 0.55 : 0.6) + font * 1.6) * k, h: font * 1.9 * k };
}

/** Caja aproximada de la etiqueta de una isla, en unidades del mapa. */
function labelBox(i: { title: string; cx: number; cy: number; r: number; level: string; labelSide?: LabelSide }, k: number): Box {
  const { w, h } = labelSize(i.title, i.level, k);
  if (i.labelSide === 'right' || i.labelSide === 'left') {
    const l = i.labelSide === 'right' ? i.cx + i.r + LABEL_SIDE_GAP : i.cx - i.r - LABEL_SIDE_GAP - w;
    return { l, r: l + w, t: i.cy - h / 2, b: i.cy + h / 2 };
  }
  const t = i.cy + i.r + LABEL_GAP;
  return { l: i.cx - w / 2, r: i.cx + w / 2, t, b: t + h };
}

/** Ubica las islas automáticas midiendo etiquetas para un mapa de `frame` px.
    Devuelve los choques que quedaron, cuántas veces hubo que partir una lista y qué tan lejos de la
    madre quedaron las listas (`far`). Con `limit`, abandona (`aborted`) apenas no puede mejorarlo. */
function placeAuto(
  islands: Island[],
  w: number,
  h: number,
  frame: number,
  smallest: number,
  limit?: { splits: number; far: number },
) {
  const auto = islands.filter((i) => i.auto);
  if (!auto.length) return { clashes: 0, splits: 0, far: 0, aborted: false };
  let splits = 0;
  let far = 0;
  let aborted = false;
  const k = w / frame;
  const kSmall = w / smallest;
  let leftover = 0;
  const pad = 20; // aire entre cosas
  const grow = (b: Box, p = pad): Box => ({ l: b.l - p, t: b.t - p, r: b.r + p, b: b.b + p });
  const circle = (cx: number, cy: number, r: number): Box => ({ l: cx - r, t: cy - r, r: cx + r, b: cy + r });

  // Obstáculos: las islas fijas (con sus anillos), sus etiquetas y el hilo entre estaciones.
  // Las pelotitas se ven siempre, así que esquivan las etiquetas fijas tal como se ven en el mapa más
  // chico (`forDots`). Sus etiquetas solo aparecen desde `frame`: esquivan las fijas medidas ahí (`taken`).
  const fixed = islands.filter((i) => !i.auto);
  const taken = boxIndex();
  const forDots = boxIndex();
  for (const i of fixed) {
    taken.add(circle(i.cx, i.cy, i.r * 1.3), labelBox(i, k));
    forDots.add(labelBox(i, kSmall));
  }
  const st = fixed.filter((i) => i.kind === 'station').sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  for (let s = 0; s < st.length - 1; s++) {
    for (let t = 0.05; t < 1; t += 0.05) {
      const x = st[s].cx + (st[s + 1].cx - st[s].cx) * t;
      const y = st[s].cy + (st[s + 1].cy - st[s].cy) * t;
      taken.add(circle(x, y, 40));
    }
  }

  const groups = new Map<string, Island[]>();
  for (const i of auto) groups.set(i.branchFrom ?? '', [...(groups.get(i.branchFrom ?? '') ?? []), i]);

  for (const [motherId, list] of groups) placeList(list, fixed.find((m) => m.id === motherId));
  return { clashes: leftover, splits, far, aborted };

  function placeList(list: Island[], mother: Island | undefined) {
    if (aborted) return;
    const hx = mother?.cx ?? w / 2;
    const hy = mother?.cy ?? h / 2;
    const n = list.length;
    const r = list[0].r;
    const lw = Math.max(...list.map((i) => labelSize(i.title, i.level, k).w));
    const lh = labelSize('', 'islet', k).h;
    const pitch = Math.max(r * 2.6 + 24, lh + 34); // entre filas
    const colW = r * 2 + LABEL_SIDE_GAP + lw + 80; // entre columnas
    const margin = 40;
    const step = 40;
    // Valores de `a` a `b` cada `step`, más el propio `b` (así se prueban los dos bordes).
    const steps = (a: number, b: number) => {
      const v: number[] = [];
      for (let x = a; x < b; x += step) v.push(x);
      if (b >= a) v.push(b);
      return v;
    };

    // Todas las ubicaciones posibles (columnas × lado de la etiqueta × punto de anclaje), de la más
    // linda a la menos: cerca de la madre, debajo antes que arriba, pocas columnas, etiqueta a la derecha.
    type Option = { cols: number; side: 'right' | 'left'; ax: number; ay: number; score: number; dist: number };
    // Se reparten en franjas por distancia a la madre y se ordenan de a una franja: casi siempre la
    // primera alcanza, y así no hace falta ordenar todas.
    const BANDS = [700, 1400, 2400, Infinity];
    const bands: Option[][] = BANDS.map(() => []);
    const maxCols = Math.min(n, Math.max(3, Math.ceil(n / 3)));
    for (let cols = 1; cols <= maxCols; cols++) {
      const rows = Math.ceil(n / cols);
      const spanX = (cols - 1) * colW;
      const spanY = (rows - 1) * pitch;
      for (const side of ['right', 'left'] as const) {
        const extL = side === 'left' ? r + LABEL_SIDE_GAP + lw : r;
        const extR = side === 'right' ? r + LABEL_SIDE_GAP + lw : r;
        for (const ay of steps(margin + r, h - margin - r - spanY)) {
          for (const ax of steps(margin + extL, w - margin - extR - spanX)) {
            const mx = ax + spanX / 2; // centro de la primera fila
            const dist = Math.hypot((mx - hx) * 1.1, ay - hy) + (ay < hy ? 350 : 0);
            if (limit && dist > limit.far) continue;
            if (n > 1 && dist > 2400) continue; // una lista lejos de su madre se lee mal: mejor partirla
            const score = dist + (cols - 1) * 260 + (side === 'left' ? 60 : 0);
            bands[BANDS.findIndex((b) => score <= b)].push({ cols, side, ax, ay, dist, score });
          }
        }
      }
    }

    const spots = (o: Option) =>
      list.map((i, idx) => {
        const rows = Math.ceil(n / o.cols);
        const c = Math.floor(idx / rows);
        const row = idx % rows;
        return { i, cx: o.ax + c * colW, cy: o.ay + row * pitch, row };
      });
    let best: { o: Option; clashes: number } | null = null;
    search: for (const band of bands) {
    band.sort((a, b) => a.score - b.score);
    for (const o of band) {
      let clashes = 0;
      check: for (const sp of spots(o)) {
        const dot = grow(circle(sp.cx, sp.cy, r * 1.3));
        const label = grow(labelBox({ ...sp.i, cx: sp.cx, cy: sp.cy, labelSide: o.side }, k), pad / 2);
        clashes += taken.hits(dot, label);
        clashes += forDots.hits(circle(sp.cx, sp.cy, r + 6)); // en el mapa chico alcanza con que la pelotita no toque
        if (best && clashes >= best.clashes) break check; // ya es peor: no seguir contando
      }
      if (!best || clashes < best.clashes) best = { o, clashes };
      if (clashes === 0) break search; // la primera sin choques es la mejor
    }
    }
    // Si la lista entera no entra limpia en ningún lado, se parte en dos listas más cortas.
    if (!best || (limit && best.clashes > 0)) {
      if (limit && (!best || n === 1 || splits + 1 > limit.splits)) {
        aborted = true;
        return;
      }
    }
    if (best!.clashes > 0 && n > 1) {
      splits++;
      const half = Math.ceil(n / 2);
      placeList(list.slice(0, half), mother);
      placeList(list.slice(half), mother);
      return;
    }

    leftover += best!.clashes;
    far += best!.o.dist;
    const placed = spots(best!.o);
    placed.forEach((sp, idx) => {
      const i = sp.i;
      i.cx = sp.cx;
      i.cy = sp.cy;
      i.labelSide = best!.o.side;
      i.blob = blobPath(i.id, i.cx, i.cy, i.r);
      // la primera de cada columna cuelga de la madre; las demás, de la de arriba (enredadera)
      i.linkFrom = sp.row === 0 ? i.branchFrom : placed[idx - 1].i.id;
      taken.add(circle(i.cx, i.cy, i.r * 1.3), labelBox(i, k));
    });
  }
}

const memo = new Map<string, WorldLayout>();

export function layoutWorld(input: IslandInput[], orientation: Orientation): WorldLayout {
  const key = orientation + JSON.stringify(input);
  const hit = memo.get(key);
  if (hit) return hit;
  const layout = computeWorld(input, orientation);
  if (memo.size > 20) memo.clear();
  memo.set(key, layout);
  return layout;
}

function computeWorld(input: IslandInput[], orientation: Orientation): WorldLayout {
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

  // Se prueba cada tamaño de etiqueta, de chico a grande. Gana el primero que deja la lista entera, sin
  // choques y cerca de su madre (casi tan cerca como con el tamaño más grande); si ninguno, el primero
  // sin choques que quede cerca; si no, el más grande.
  const frames = LABEL_FRAMES[orientation];
  const largest = frames[frames.length - 1];
  const last = { frame: largest, ...placeAuto(islands, w, h, largest, frames[0]) };
  const limit = { splits: last.splits, far: last.far * 1.25 + 300 };
  let pick = last;
  if (last.clashes === 0) {
    for (const frame of frames.slice(0, -1)) {
      const t = { frame, ...placeAuto(islands, w, h, frame, frames[0], limit) };
      if (!t.aborted && t.clashes === 0 && t.far <= limit.far && t.splits <= limit.splits) {
        pick = t;
        break;
      }
    }
    if (pick === last) placeAuto(islands, w, h, largest, frames[0]);
  }
  const isletLabelsFrom: number = pick.frame;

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
    .filter((i) => (i.linkFrom ?? i.branchFrom) && byLaidId.has((i.linkFrom ?? i.branchFrom)!))
    .map((i) => {
      const p = byLaidId.get((i.linkFrom ?? i.branchFrom)!)!;
      const mx = (p.cx + i.cx) / 2;
      const my = (p.cy + i.cy) / 2;
      const dx = i.cx - p.cx;
      const dy = i.cy - p.cy;
      const bend = 0.16;
      const qx = mx - dy * bend;
      const qy = my + dx * bend;
      return { d: `M${f(p.cx)} ${f(p.cy)}Q${f(qx)} ${f(qy)} ${f(i.cx)} ${f(i.cy)}`, from: p.id, to: i.id };
    });

  return { w, h, orientation, islands, stations, thread, branches, isletLabelsFrom };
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
