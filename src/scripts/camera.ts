/**
 * Cámara estilo Prezi sobre la laguna.
 *
 * Por qué <canvas> y no una capa DOM escalada: entre "isla que llena la pantalla" y "mapa completo"
 * hay un zoom de ~15–20×. Escalar una capa DOM/SVG con transform obliga al navegador a rasterizar
 * texturas enormes (memoria y saltos). En canvas cada cuadro se dibuja nítido con ~25 formas
 * (< 1 ms), sin tocar el layout. El contenido HTML solo anima transform y opacity.
 *
 * El vuelo usa la curva de zoom suave de van Wijk & Nuij (la misma idea que usa Prezi):
 * se aleja lo justo para ver origen y destino, recorre el hilo y se vuelve a acercar.
 */
import {
  layoutWorld, islandForPath, ISLAND_FILL, LAGOON, PAPER, THREAD, INK, BLOB_MIN, MAP_HINT_H, MAP_MIN_H, legendSpace, legendShown,
  type WorldLayout, type Orientation, type IslandInput,
} from '../lib/world';

export type Cam = { x: number; y: number; w: number };

type Prepared = {
  L: WorldLayout;
  blobs: Path2D[];
  thread: Path2D[];
  branches: Path2D[];
};

const RHO = 1.25;

function interpolateZoom(a: [number, number, number], b: [number, number, number]) {
  const [ux0, uy0, w0] = a;
  const [ux1, uy1, w1] = b;
  const dx = ux1 - ux0;
  const dy = uy1 - uy0;
  const d2 = dx * dx + dy * dy;
  const rho2 = RHO * RHO;
  const rho4 = rho2 * rho2;
  let S: number;
  let fn: (t: number) => [number, number, number];
  if (d2 < 1e-6) {
    S = Math.log(w1 / w0) / RHO;
    fn = (t) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(RHO * t * S)];
  } else {
    const d1 = Math.sqrt(d2);
    const b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1);
    const b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1);
    const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
    const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
    S = (r1 - r0) / RHO;
    fn = (t) => {
      const s = t * S;
      const c0 = Math.cosh(r0);
      const u = (w0 / (rho2 * d1)) * (c0 * Math.tanh(RHO * s + r0) - Math.sinh(r0));
      return [ux0 + u * dx, uy0 + u * dy, (w0 * c0) / Math.cosh(RHO * s + r0)];
    };
  }
  return { fn, duration: Math.abs(S) * 1000 * (RHO / Math.SQRT2) };
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const portraitMQ = () => window.matchMedia('(orientation: portrait)');

export class Camera {
  private el = document.getElementById('world')!;
  private canvas = this.el.querySelector('canvas')!;
  private ctx = this.canvas.getContext('2d')!;
  private prepared = new Map<Orientation, Prepared>();
  private islands: IslandInput[];
  private vw = 0;
  private vh = 0;
  private dpr = 1;
  private raf = 0;

  constructor(islands: IslandInput[]) {
    this.islands = islands;
    this.resize();
    window.addEventListener('resize', () => this.resize(), { passive: true });
  }

  private get orientation(): Orientation {
    return portraitMQ().matches ? 'portrait' : 'landscape';
  }

  private get P(): Prepared {
    const o = this.orientation;
    let p = this.prepared.get(o);
    if (!p) {
      const L = layoutWorld(this.islands, o);
      p = {
        L,
        blobs: L.islands.map((i) => new Path2D(i.blob)),
        thread: L.thread.map((s) => new Path2D(s.d)),
        branches: L.branches.map((b) => new Path2D(b.d)),
      };
      this.prepared.set(o, p);
    }
    return p;
  }

  resize() {
    this.vw = window.innerWidth;
    this.vh = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.vw * this.dpr);
    this.canvas.height = Math.round(this.vh * this.dpr);
  }

  /** Cámara en reposo sobre una isla: la isla llena toda la pantalla (es el fondo de la estación). */
  private restOn(id: string): Cam | null {
    const i = this.P.L.islands.find((x) => x.id === id);
    if (!i) return null;
    const halfDiag = Math.hypot(this.vw, this.vh) / 2;
    const s = (halfDiag / (i.r * BLOB_MIN)) * 1.04;
    return { x: i.cx, y: i.cy, w: this.vw / s };
  }

  /** Encuadre del mapa: el mismo que el SVG de /mapa (lo mide si está en pantalla). */
  mapCam(): Cam {
    const { L } = this.P;
    const frame = [...document.querySelectorAll<HTMLElement>('.map-frame')].find((f) => f.offsetParent !== null);
    let left: number;
    let top: number;
    let width: number;
    if (frame) {
      const r = frame.getBoundingClientRect();
      left = r.left;
      top = r.top;
      width = r.width;
    } else {
      const header = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 56;
      const ind = document.querySelector('.indicator-wrap')?.getBoundingClientRect().height ?? 56;
      // Misma cuenta que WorldMap.astro: la línea de arriba y, si va, la lista de las islitas.
      const areaH = Math.max(MAP_MIN_H, this.vh - header - ind - 16 - MAP_HINT_H);
      const areaW = this.vw - 24;
      const R = legendShown(L, areaW, areaH) ? legendSpace(L, areaW, areaH) : 0;
      const portrait = L.orientation === 'portrait';
      width = portrait ? Math.min(areaW, ((areaH - R) * L.w) / L.h) : Math.min(areaW - R, (areaH * L.w) / L.h);
      const height = (width * L.h) / L.w;
      left = (this.vw - width - (portrait ? 0 : R)) / 2;
      top = header + MAP_HINT_H + (areaH - height - (portrait ? R : 0)) / 2;
    }
    const k = width / L.w;
    return { x: (this.vw / 2 - left) / k, y: (this.vh / 2 - top) / k, w: this.vw / k };
  }

  camForPath(pathname: string): Cam | null {
    if (/^\/mapa\/?$/.test(pathname)) return this.mapCam();
    const isl = islandForPath(this.islands, pathname);
    return isl ? this.restOn(isl.id) : null;
  }

  stationIndex(pathname: string) {
    const isl = islandForPath(this.islands, pathname);
    return isl ? this.P.L.stations.findIndex((s) => s.id === isl.id) : -1;
  }

  draw(cam: Cam, walked: Set<number>, drawing?: { seg: number; p: number }) {
    const { ctx, vw, vh, dpr } = this;
    const { L, blobs, thread, branches } = this.P;
    const s = vw / cam.w;
    const tx = vw / 2 - s * cam.x;
    const ty = vh / 2 - s * cam.y;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = LAGOON;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * tx, dpr * ty);
    ctx.lineCap = 'round';

    // Ondas alrededor de las islas
    ctx.strokeStyle = PAPER;
    ctx.lineWidth = 5;
    ctx.setLineDash([]);
    for (const i of L.islands) {
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(i.cx, i.cy, i.r * 1.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.arc(i.cx, i.cy, i.r * 1.6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Desvíos a páginas
    ctx.strokeStyle = THREAD;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 6;
    ctx.setLineDash([2, 18]);
    branches.forEach((b) => ctx.stroke(b));

    // Hilo principal: punteado lo que falta, lleno lo recorrido
    thread.forEach((p, i) => {
      if (walked.has(i)) {
        ctx.globalAlpha = 1;
        ctx.lineWidth = 12;
        ctx.setLineDash([]);
      } else {
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 9;
        ctx.setLineDash([26, 22]);
      }
      ctx.stroke(p);
    });
    if (drawing && thread[drawing.seg]) {
      const len = L.thread[drawing.seg].length;
      ctx.globalAlpha = 1;
      ctx.lineWidth = 12;
      ctx.setLineDash([len * drawing.p, len * 2]);
      ctx.stroke(thread[drawing.seg]);
    }
    ctx.setLineDash([]);

    // Islas: sombra cálida + relleno + borde papel (sticker)
    L.islands.forEach((i, n) => {
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = INK;
      ctx.save();
      ctx.translate(0, 14);
      ctx.fill(blobs[n]);
      ctx.restore();
      ctx.globalAlpha = 1;
      ctx.fillStyle = ISLAND_FILL[i.color];
      ctx.fill(blobs[n]);
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = i.level === 'islet' ? 6 : 10;
      ctx.stroke(blobs[n]);
      if (i.kind === 'station' && i.order) {
        ctx.fillStyle = i.color === 'profunda' ? PAPER : INK;
        ctx.font = `600 ${Math.round(i.r * 0.8)}px Fredoka, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(i.order), i.cx, i.cy + i.r * 0.04);
      }
    });
    ctx.globalAlpha = 1;
  }

  show() {
    this.el.classList.add('is-on');
  }
  hide() {
    cancelAnimationFrame(this.raf);
    this.el.classList.remove('is-on');
  }

  /** Vuela de una cámara a otra. Si `seg` está definido, el hilo de ese tramo se dibuja durante el viaje. */
  fly(from: Cam, to: Cam, walked: Set<number>, seg?: number): Promise<void> {
    cancelAnimationFrame(this.raf);
    const z = interpolateZoom([from.x, from.y, from.w], [to.x, to.y, to.w]);
    const duration = Math.min(1100, Math.max(650, z.duration * 0.8));
    this.draw(from, walked, seg !== undefined ? { seg, p: 0 } : undefined);
    this.show();
    return new Promise((resolve) => {
      const start = performance.now();
      const frame = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const [x, y, w] = z.fn(ease(t));
        this.draw({ x, y, w }, walked, seg !== undefined ? { seg, p: ease(Math.min(1, t * 1.15)) } : undefined);
        if (t < 1) this.raf = requestAnimationFrame(frame);
        else resolve();
      };
      this.raf = requestAnimationFrame(frame);
    });
  }
}
