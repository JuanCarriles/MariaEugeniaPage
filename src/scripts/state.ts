/**
 * Estado del recorrido, solo en sessionStorage (se borra al cerrar la pestaña).
 * El síntoma NUNCA va en la URL ni a la medición: es un dato de salud (Ley 25.326).
 */
import type { ClientData } from '../lib/content';

const KEYS = { symptoms: 'mm.sintomas', visited: 'mm.visitadas', last: 'mm.ultima' } as const;
export const MAX_SYMPTOMS = 3;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* modo privado o almacenamiento lleno: el sitio sigue funcionando con textos genéricos */
  }
}

export const getSymptoms = () => read<string[]>(KEYS.symptoms, []).slice(0, MAX_SYMPTOMS);
export const setSymptoms = (slugs: string[]) => write(KEYS.symptoms, slugs.slice(0, MAX_SYMPTOMS));
export const getVisited = () => new Set(read<string[]>(KEYS.visited, []));
export function markVisited(id: string) {
  const v = getVisited();
  v.add(id);
  write(KEYS.visited, [...v]);
}
export const getLast = () => read<string | null>(KEYS.last, null);
export const setLast = (path: string) => write(KEYS.last, path);

let cache: { el: Element; data: ClientData } | undefined;
export function getData(): ClientData {
  const el = document.getElementById('mm-data')!;
  if (cache?.el !== el) cache = { el, data: JSON.parse(el.textContent || '{}') };
  return cache.data;
}
