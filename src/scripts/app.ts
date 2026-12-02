/**
 * Orquestación del recorrido.
 * - Astro <ClientRouter /> se ocupa de las URLs, el historial y el botón "atrás".
 * - Durante la "preparación" de cada navegación (mientras se descarga la página nueva)
 *   el contenido se desvanece y la cámara vuela sobre la laguna hasta la isla de destino.
 * - Al llegar, el contenido nuevo aparece (opacity + transform) y la laguna se oculta.
 * - Con prefers-reduced-motion: solo un fundido corto, sin zoom ni paneo.
 */
import { navigate } from 'astro:transitions/client';
import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client';
import { Camera } from './camera';
import { getData, getVisited, markVisited, setLast, getLast } from './state';
import { initPage, getScenes } from './journey';
import { initConsent, track } from './track';
import { islandForPath } from '../lib/world';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let camera: Camera | null = null;
let navigated = false;

function getCamera() {
  if (!camera && document.getElementById('world')) {
    try {
      camera = new Camera(getData().islands);
    } catch {
      camera = null;
    }
  }
  return camera;
}

function stations() {
  return getData()
    .islands.filter((i) => i.kind === 'station')
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function walkedSegments() {
  const v = getVisited();
  const st = stations();
  const set = new Set<number>();
  for (let i = 0; i < st.length - 1; i++) if (v.has(st[i].id) && v.has(st[i + 1].id)) set.add(i);
  return set;
}

/* ───────── Salida: fundido + vuelo de cámara (en paralelo con la descarga) ───────── */
document.addEventListener('astro:before-preparation', (ev) => {
  const e = ev as TransitionBeforePreparationEvent;
  if (e.formData || (e.from.pathname === e.to.pathname && e.from.search === e.to.search)) return;
  const main = document.querySelector('main');
  if (!main) return;
  const rm = reduced();
  const leave = main.animate(
    [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: rm ? 'none' : 'scale(0.985)' },
    ],
    { duration: rm ? 150 : 220, easing: 'ease-in', fill: 'forwards' },
  );

  let flight: Promise<unknown> = leave.finished;
  const cam = rm ? null : getCamera();
  if (cam) {
    const from = cam.camForPath(e.from.pathname);
    const to = cam.camForPath(e.to.pathname);
    if (from && to) {
      const a = cam.stationIndex(e.from.pathname);
      const b = cam.stationIndex(e.to.pathname);
      const walked = walkedSegments();
      const seg = a >= 0 && b === a + 1 && !walked.has(a) ? a : undefined;
      flight = cam.fly(from, to, walked, seg);
    }
  }
  const original = e.loader;
  e.loader = async () => {
    await Promise.all([original(), flight, leave.finished.catch(() => undefined)]);
  };
});

document.addEventListener('astro:before-swap', (ev) => {
  const e = ev as TransitionBeforeSwapEvent;
  e.newDocument.documentElement.classList.add('js', 'mm-entering');
  navigated = true;
});

/* ───────── Llegada ───────── */
function arrive() {
  const root = document.documentElement;
  root.classList.add('js');
  const main = document.querySelector('main');
  const entering = root.classList.contains('mm-entering');
  root.classList.remove('mm-entering');
  if (main && entering) {
    const rm = reduced();
    const enter = main.animate(
      [
        { opacity: 0, transform: rm ? 'none' : 'scale(1.015)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: rm ? 150 : 340, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    );
    enter.finished.then(() => camera?.hide()).catch(() => camera?.hide());
  } else {
    camera?.hide();
  }

  const kind = document.body.dataset.kind;
  const isl = islandForPath(getData().islands, location.pathname);
  if (isl) markVisited(isl.id);
  if (kind !== 'map') setLast(location.pathname);

  initPage();
  initConsent();

  if (navigated) {
    // Foco al título de la estación para lectores de pantalla y teclado
    const h = document.querySelector<HTMLElement>('main h1');
    if (h) {
      h.setAttribute('tabindex', '-1');
      h.focus({ preventScroll: true });
    }
  }
}
document.addEventListener('astro:page-load', arrive);

/* ───────── Paso a paso: escenas y estaciones ───────── */
function step(dir: 1 | -1) {
  if (document.body.dataset.kind !== 'station') return;
  const sc = getScenes();
  if (sc && (dir > 0 ? sc.next() : sc.prev())) return;
  const st = stations();
  const i = st.findIndex((s) => s.id === document.body.dataset.island);
  const target = st[i + dir];
  if (!target) return;
  const hash = dir < 0 && target.scenes.length ? `#${target.scenes[target.scenes.length - 1]}` : '';
  navigate(target.path + hash);
}

function closeMap() {
  navigate(getLast() || '/');
}

document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
  const t = e.target as HTMLElement;
  if (t.closest('input, textarea, select, [contenteditable]')) return;
  const kind = document.body.dataset.kind;
  if (e.key === 'ArrowRight' && kind === 'station') {
    e.preventDefault();
    step(1);
  } else if (e.key === 'ArrowLeft' && kind === 'station') {
    e.preventDefault();
    step(-1);
  } else if ((e.key === 'm' || e.key === 'M') && kind !== 'map') {
    navigate('/mapa');
  } else if (e.key === 'Escape' && kind === 'map') {
    closeMap();
  }
});

/* Gestos: deslizar a izquierda/derecha en las estaciones */
let touch: { x: number; y: number; t: number } | null = null;
document.addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType !== 'touch' || document.body.dataset.kind !== 'station') return;
    if ((e.target as HTMLElement).closest('input, textarea, select, .no-swipe')) return;
    touch = { x: e.clientX, y: e.clientY, t: performance.now() };
  },
  { passive: true },
);
document.addEventListener(
  'pointerup',
  (e) => {
    if (!touch) return;
    const dx = e.clientX - touch.x;
    const dy = e.clientY - touch.y;
    const dt = performance.now() - touch.t;
    touch = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5 && dt < 700) step(dx < 0 ? 1 : -1);
  },
  { passive: true },
);
document.addEventListener('pointercancel', () => (touch = null));

/* Clics: escenas (anclas internas), cerrar mapa y medición de WhatsApp */
document.addEventListener(
  'click',
  (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a) return;
    if (a.dataset.sceneGo !== undefined) {
      const sc = getScenes();
      if (sc) {
        e.preventDefault();
        sc.go(a.hash.slice(1));
      }
      return;
    }
    if (a.hostname === 'wa.me') {
      track('whatsapp_click', { ubicacion: a.dataset.track || 'otro' });
    }
  },
  true,
);
