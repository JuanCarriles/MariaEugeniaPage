/**
 * Medición: eventos genéricos (sin síntomas, tratamientos ni datos personales).
 * - Siempre: window.dataLayer (listo para GTM/GA4 si se agrega después).
 * - Píxel de Meta: solo si hay ID configurado Y la visitante aceptó en el aviso de cookies.
 */
declare global {
  interface Window {
    dataLayer?: unknown[];
    fbq?: ((...args: unknown[]) => void) & { queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown; callMethod?: (...a: unknown[]) => void };
    _fbq?: unknown;
  }
}

const CONSENT_KEY = 'mm.consent';
const META_EVENTS: Record<string, string> = { whatsapp_click: 'Contact', form_submit: 'Lead' };
let pixelReady = false;

export function track(event: string, params: Record<string, string> = {}) {
  (window.dataLayer ||= []).push({ event, ...params });
  if (pixelReady && META_EVENTS[event]) window.fbq?.('track', META_EVENTS[event]);
}

function getConsent() {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}
function setConsent(v: 'si' | 'no') {
  try {
    localStorage.setItem(CONSENT_KEY, v);
  } catch {
    /* sin almacenamiento: se vuelve a preguntar */
  }
}

function loadPixel(id: string) {
  if (pixelReady) return;
  /* Snippet oficial de Meta, cargado solo tras el consentimiento */
  const f = window;
  if (!f.fbq) {
    const n: any = function (...args: unknown[]) {
      n.callMethod ? n.callMethod(...args) : n.queue.push(args);
    };
    n.push = n;
    n.loaded = true;
    n.version = '2.0';
    n.queue = [];
    f.fbq = n;
    f._fbq = n;
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
  }
  window.fbq!('init', id);
  pixelReady = true;
}

/** Se llama en cada página (astro:page-load). */
export function initConsent() {
  const box = document.getElementById('consent');
  const id = box?.dataset.pixel;
  if (!box || !id) return;

  const decision = getConsent();
  if (decision === 'si') loadPixel(id);
  if (pixelReady) window.fbq?.('track', 'PageView');
  box.hidden = decision !== null;

  box.querySelectorAll<HTMLButtonElement>('[data-consent]').forEach((b) =>
    b.addEventListener('click', () => {
      const v = b.dataset.consent === 'si' ? 'si' : 'no';
      setConsent(v);
      box.hidden = true;
      if (v === 'si') {
        loadPixel(id);
        window.fbq?.('track', 'PageView');
      } else if (pixelReady) {
        window.fbq?.('consent', 'revoke');
        pixelReady = false;
      }
    }),
  );
  document.querySelectorAll<HTMLButtonElement>('[data-consent-open]').forEach((b) =>
    b.addEventListener('click', () => {
      box.hidden = false;
      box.querySelector<HTMLButtonElement>('[data-consent="no"]')?.focus();
    }),
  );
}
