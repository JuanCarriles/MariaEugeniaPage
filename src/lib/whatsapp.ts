/** Utilidades de WhatsApp compartidas por servidor y cliente. */

export function waLink(number: string, text: string) {
  return `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
}

export function joinEs(items: string[]) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}`;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * Mensaje del recorrido: usa la plantilla de Configuración con {sintomas} y {tratamiento}.
 * Sin síntomas elegidos devuelve el mensaje por defecto.
 */
export function journeyMessage(tpl: string, fallback: string, fragments: string[], treatmentTitle?: string) {
  if (!fragments.length || !tpl) return fallback;
  let msg = tpl.replace('{sintomas}', joinEs(fragments));
  msg = treatmentTitle
    ? msg.replace('{tratamiento}', lowerFirst(treatmentTitle))
    : msg.replace(/\s*para hablar de \{tratamiento\}/, '').replace('{tratamiento}', '');
  return msg;
}

/**
 * Ranking de tratamientos según los síntomas elegidos.
 * Cada síntoma suma puntos según la prioridad (1.º = 3, 2.º = 2, 3.º = 1). Empate: gana el destacado.
 */
export function rankTreatments<T extends { slug: string; featured: boolean }>(
  chosen: { t: string[] }[],
  treatments: T[],
): T[] {
  const score = new Map<string, number>();
  for (const s of chosen) s.t.forEach((slug, i) => score.set(slug, (score.get(slug) ?? 0) + Math.max(3 - i, 1)));
  return [...treatments].sort((a, b) => {
    const d = (score.get(b.slug) ?? 0) - (score.get(a.slug) ?? 0);
    if (d) return d;
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return 0;
  });
}
