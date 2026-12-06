/**
 * Personalización del recorrido y escenas dentro de las estaciones.
 * Todo funciona sin elección (textos genéricos) y sin JavaScript (el HTML ya trae el contenido).
 */
import { getData, getSymptoms, setSymptoms, getVisited, getLast, MAX_SYMPTOMS } from './state';
import { journeyMessage, rankTreatments, waLink } from '../lib/whatsapp';
import { track } from './track';
import { initCarousel } from './carousel';

/* ───────── Selección actual ───────── */
export function chosen() {
  const d = getData();
  const slugs = getSymptoms();
  return slugs.map((s) => d.symptoms.find((x) => x.slug === s)).filter((x): x is NonNullable<typeof x> => !!x);
}

export function recommended() {
  const d = getData();
  const sel = chosen();
  return sel.length ? rankTreatments(sel, d.treatments) : [];
}

export function currentMessage() {
  const d = getData();
  const sel = chosen();
  const top = recommended()[0];
  return journeyMessage(d.wa.tpl, d.wa.def, sel.map((s) => s.frag), top?.title);
}

function updateWhatsAppLinks() {
  const d = getData();
  const href = waLink(d.wa.number, currentMessage());
  document.querySelectorAll<HTMLAnchorElement>('a[data-wa="journey"]').forEach((a) => (a.href = href));
}

/* ───────── 1 · Hola: burbujas ───────── */
function initHero() {
  const group = document.querySelector<HTMLElement>('[data-feelings]');
  if (!group) return;
  const boxes = [...group.querySelectorAll<HTMLInputElement>('input[type=checkbox]')];
  const cta = document.querySelector<HTMLAnchorElement>('[data-feel-cta]');
  const hint = document.querySelector<HTMLElement>('[data-feel-hint]');
  const saved = new Set(getSymptoms());
  boxes.forEach((b) => (b.checked = saved.has(b.value)));

  const sync = () => {
    const on = boxes.filter((b) => b.checked).map((b) => b.value);
    setSymptoms(on);
    group.classList.toggle('is-full', on.length >= MAX_SYMPTOMS);
    if (cta) {
      const label = cta.querySelector('[data-label]');
      if (label) label.textContent = on.length ? cta.dataset.chosen! : cta.dataset.empty!;
      cta.classList.toggle('is-chosen', on.length > 0);
    }
    updateWhatsAppLinks();
  };
  boxes.forEach((b) =>
    b.addEventListener('change', () => {
      const on = boxes.filter((x) => x.checked);
      if (on.length > MAX_SYMPTOMS) {
        b.checked = false;
        hint?.classList.remove('is-nudge');
        void hint?.offsetWidth;
        hint?.classList.add('is-nudge');
        return;
      }
      sync();
    }),
  );
  sync();
}

/* ───────── 2 · Te entiendo: primero tu frase ───────── */
function initVoices() {
  const list = document.querySelector<HTMLElement>('[data-voices]');
  if (!list) return;
  const sel = chosen();
  const intro = document.querySelector<HTMLElement>('[data-voices-yours]');
  if (!sel.length) return;
  const generic = [...list.querySelectorAll('li')];
  const existing = new Set(generic.map((li) => li.textContent?.trim().replace(/^“|”$/g, '')));
  sel
    .slice()
    .reverse()
    .forEach((s) => {
      // si la frase ya está entre las genéricas, se resalta en lugar de repetirse
      const twin = generic.find((li) => li.textContent?.includes(s.phrase));
      if (twin) {
        twin.querySelector('.voice')?.classList.add('is-yours');
        list.prepend(twin);
        return;
      }
      if (existing.has(s.phrase)) return;
      const li = document.createElement('li');
      li.className = 'voice-item';
      const p = document.createElement('p');
      p.className = 'voice is-yours';
      p.textContent = `“${s.phrase}”`;
      li.append(p);
      list.prepend(li);
    });
  [...list.children].forEach((li, i) => (li as HTMLElement).style.setProperty('--i', String(i)));
  if (intro) intro.hidden = false;
}

/* ───────── 3 · Por dónde empezar ───────── */
function initRecommend() {
  const box = document.querySelector<HTMLElement>('[data-recommend]');
  if (!box) return;
  const ranked = recommended();
  if (!ranked.length) return;
  box.dataset.mode = 'personal';
  const heading = document.querySelector<HTMLElement>('[data-recommend-heading]');
  if (heading?.dataset.personal) heading.textContent = heading.dataset.personal;
  ranked.forEach((t, i) => {
    const card = box.querySelector<HTMLElement>(`[data-treatment="${t.slug}"]`);
    if (!card) return;
    card.style.order = String(i * 2);
    card.classList.toggle('is-suggested', i === 0);
  });
  const yours = document.querySelector<HTMLElement>('[data-recommend-for]');
  if (yours) {
    yours.textContent = `Elegiste: ${chosen().map((s) => s.label).join(' · ')}`;
    yours.hidden = false;
  }
}

/* ───────── 7 · Hablemos: mensaje editable ───────── */
function initMessage() {
  const text = document.querySelector<HTMLTextAreaElement>('[data-wa-text]');
  const link = document.querySelector<HTMLAnchorElement>('[data-wa-from-text]');
  if (!text || !link) return;
  const d = getData();
  if (!text.dataset.touched) text.value = currentMessage();
  const sync = () => (link.href = waLink(d.wa.number, text.value.trim() || d.wa.def));
  text.addEventListener('input', () => {
    text.dataset.touched = '1';
    sync();
  });
  sync();
}

/* ───────── Formulario ───────── */
function initForm() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form) return;
  const t = form.querySelector<HTMLInputElement>('input[name="t"]');
  if (t) t.value = String(Date.now());
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const btn = form.querySelector<HTMLButtonElement>('button[type=submit]');
    btn?.setAttribute('disabled', '');
    if (status) status.textContent = 'Enviando…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || 'No pudimos enviar tu consulta.');
      track('form_submit', { formulario: 'contacto' });
      const done = document.querySelector<HTMLElement>('[data-form-done]');
      form.hidden = true;
      if (done) {
        done.hidden = false;
        done.focus();
      }
    } catch (err) {
      if (status) status.textContent = `${(err as Error).message} Probá de nuevo o escribinos por WhatsApp.`;
      btn?.removeAttribute('disabled');
    }
  });
}

/* ───────── Indicador y mapa ───────── */
function markProgress() {
  const visited = getVisited();
  document.querySelectorAll<HTMLElement>('.ind-dot[data-island]').forEach((a) => {
    a.classList.toggle('is-visited', visited.has(a.dataset.island!));
  });
  if (document.body.dataset.kind !== 'map') return;
  const d = getData();
  const stations = d.islands.filter((i) => i.kind === 'station').sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  document.querySelectorAll<SVGPathElement>('.seg-walked').forEach((p) => {
    const i = Number(p.dataset.seg);
    p.classList.toggle('is-walked', visited.has(stations[i]?.id) && visited.has(stations[i + 1]?.id));
  });
  const last = getLast();
  const here = last ? d.islands.find((i) => i.path === last.split('#')[0]) : undefined;
  if (here) {
    document.querySelectorAll(`.isle[data-island="${here.id}"]`).forEach((g) => g.classList.add('is-here'));
    document.querySelectorAll<HTMLElement>(`.map-label a[data-island="${here.id}"]`).forEach((a) => {
      a.classList.add('is-here');
      a.setAttribute('aria-current', 'location');
    });
  }
  const back = document.querySelector<HTMLAnchorElement>('.indicator a[data-back]');
  if (back && last) back.href = last;
}

/* ───────── Escenas ───────── */
export interface Scenes {
  next(): boolean;
  prev(): boolean;
  go(id: string): void;
}
let scenes: Scenes | null = null;
export const getScenes = () => scenes;

function initScenes() {
  scenes = null;
  const root = document.querySelector<HTMLElement>('[data-scenes]');
  if (!root) return;
  const list = [...root.querySelectorAll<HTMLElement>('[data-scene]')];
  if (list.length < 2) return;
  const dots = [...document.querySelectorAll<HTMLElement>('[data-scene-dot]')];
  let idx = Math.max(0, list.findIndex((s) => `#${s.id}` === location.hash));

  const show = (i: number, dir: number) => {
    idx = Math.max(0, Math.min(list.length - 1, i));
    list.forEach((s, j) => {
      s.hidden = j !== idx;
      s.classList.remove('scene-in', 'scene-in-back');
    });
    const cur = list[idx];
    if (dir) {
      cur.classList.add(dir > 0 ? 'scene-in' : 'scene-in-back');
      cur.querySelector<HTMLElement>('h2, h1, [data-focus]')?.focus({ preventScroll: true });
    }
    dots.forEach((d, j) => {
      d.classList.toggle('is-current', j === idx);
      d.classList.toggle('is-past', j < idx);
      if (j === idx) d.setAttribute('aria-current', 'step');
      else d.removeAttribute('aria-current');
    });
    root.dataset.scene = String(idx);
    if (dir || location.hash) history.replaceState(history.state, '', `${location.pathname}#${cur.id}`);
  };

  scenes = {
    next: () => (idx < list.length - 1 ? (show(idx + 1, 1), true) : false),
    prev: () => (idx > 0 ? (show(idx - 1, -1), true) : false),
    go: (id) => {
      const i = list.findIndex((s) => s.id === id);
      if (i >= 0) show(i, i >= idx ? 1 : -1);
    },
  };
  show(idx, 0);
}

/* ───────── 1 · Pelotitas del hero: nunca tapan el contenido ───────── */
function fitOrbs() {
  const list = document.querySelector<HTMLElement>('[data-orbs]');
  const hero = list?.parentElement;
  const main = document.querySelector<HTMLElement>('main');
  if (!list || !hero || !main) return;
  // medidas de diseño (offset*): no las afectan las animaciones de entrada ni el flotar
  const M = 8; // aire alrededor de cada pelotita (incluye lo que se mueve al flotar)
  const visibleH = main.clientHeight - hero.offsetTop;
  const blocks = [...hero.children]
    .filter((el): el is HTMLElement => el !== list && (el as HTMLElement).offsetParent !== null)
    .map((el) => ({ l: el.offsetLeft, t: el.offsetTop, r: el.offsetLeft + el.offsetWidth, b: el.offsetTop + el.offsetHeight }));
  const slots = [...list.querySelectorAll<HTMLElement>('.orb-slot')];
  const offGroups = new Set<string>();
  const group = (el: HTMLElement) => getComputedStyle(el).getPropertyValue('--orb-group').trim();
  slots.forEach((slot) => {
    slot.classList.remove('is-off');
    if (slot.offsetParent === null) return;
    const o = { l: slot.offsetLeft - M, t: slot.offsetTop - M, r: slot.offsetLeft + slot.offsetWidth + M, b: slot.offsetTop + slot.offsetHeight + M };
    // las de los márgenes quedan fuera de la caja del hero, pero tienen que entrar en la pantalla.
    // En la fila de celular (no absolutas) solo cuenta el alto: con más de 4, la fila se desliza de costado.
    const flow = getComputedStyle(slot).position !== 'absolute';
    const sideways = !flow && (o.l < -hero.offsetLeft || o.r > main.clientWidth - hero.offsetLeft);
    const outside = sideways || o.t < 0 || o.b > visibleH;
    const covers = blocks.some((k) => o.l < k.r && o.r > k.l && o.t < k.b && o.b > k.t);
    if (outside || covers) offGroups.add(group(slot));
  });
  // se ocultan por grupo (el par de arriba, el de abajo o todas), para que nunca quede una sola
  slots.forEach((slot) => slot.classList.toggle('is-off', offGroups.has(group(slot))));
}
let orbFrame = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(orbFrame);
  orbFrame = requestAnimationFrame(fitOrbs);
});

/* ───────── Por página ───────── */
export function initPage() {
  fitOrbs();
  document.fonts?.ready.then(fitOrbs);
  initHero();
  initCarousel();
  initVoices();
  initRecommend();
  initMessage();
  initForm();
  initScenes();
  updateWhatsAppLinks();
  markProgress();
}
