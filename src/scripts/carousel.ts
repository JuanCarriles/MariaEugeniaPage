/**
 * Carrusel de fotos del hero.
 * - Pasa solo cada `data-interval` ms con un fundido (solo opacity/transform).
 * - Se detiene mientras el puntero o el foco están encima, y cuando la pestaña no se ve.
 * - El botón de pausa lo detiene del todo (WCAG 2.2.2). Con prefers-reduced-motion arranca en pausa.
 * - Sin JavaScript se ve la primera foto.
 */
let timer = 0;

export function initCarousel() {
  window.clearInterval(timer);
  const root = document.querySelector<HTMLElement>('[data-carousel]');
  if (!root) return;
  const slides = [...root.querySelectorAll<HTMLElement>('[data-slide]')];
  if (slides.length < 2) return;
  const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-car-dot]')];
  const toggle = root.querySelector<HTMLButtonElement>('[data-car-toggle]');
  const every = Number(root.dataset.interval) || 6000;
  root.style.setProperty('--car-interval', `${every}ms`);

  let idx = slides.findIndex((s) => s.classList.contains('is-on'));
  if (idx < 0) idx = 0;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hold = false; // puntero o foco encima

  const show = (i: number) => {
    idx = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      s.classList.toggle('is-on', k === idx);
      if (k === idx) s.removeAttribute('aria-hidden');
      else s.setAttribute('aria-hidden', 'true');
    });
    dots.forEach((d, k) => (k === idx ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
  };
  const start = () => {
    window.clearInterval(timer);
    timer = window.setInterval(() => {
      if (!root.isConnected) return window.clearInterval(timer);
      if (!paused && !hold && !document.hidden) show(idx + 1);
    }, every);
  };
  const setPaused = (p: boolean) => {
    paused = p;
    toggle?.setAttribute('aria-pressed', String(p));
  };

  setPaused(paused);
  dots.forEach((d, k) =>
    d.addEventListener('click', () => {
      show(k);
      start(); // la foto elegida se queda el intervalo completo
    }),
  );
  toggle?.addEventListener('click', () => {
    setPaused(!paused);
    if (!paused) start();
  });
  root.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') hold = true;
  });
  root.addEventListener('pointerleave', () => (hold = false));
  root.addEventListener('focusin', () => (hold = true));
  root.addEventListener('focusout', (e) => {
    if (!root.contains(e.relatedTarget as Node | null)) hold = false;
  });
  start();
}
