/**
 * Único endpoint con servidor: recibe el formulario y lo envía por email (Resend).
 * - Validación en el servidor (no confía en el navegador).
 * - Anti-spam: campo trampa (honeypot) + tiempo mínimo de llenado.
 * - Consentimiento explícito obligatorio (Ley 25.326, datos sensibles).
 * - No guarda los datos ni los escribe en los logs.
 * Funciona con y sin JavaScript (sin JS redirige a /gracias).
 */
import type { APIRoute } from 'astro';
import { RESEND_API_KEY, CONTACT_TO, CONTACT_FROM } from 'astro:env/server';

export const prerender = false;

const MIN_FILL_MS = 2500;
const esc = (s: string) => s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

function reply(request: Request, status: number, body: { ok: boolean; error?: string }) {
  const wantsJson = (request.headers.get('accept') || '').includes('application/json');
  if (wantsJson) return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
  if (body.ok) return new Response(null, { status: 303, headers: { location: '/gracias' } });
  const html = `<!doctype html><html lang="es-AR"><meta charset="utf-8"><title>No pudimos enviar tu consulta</title>
<body style="font-family:system-ui;padding:2rem;color:#3A1F33;background:#FFFBFD"><h1>No pudimos enviar tu consulta</h1>
<p>${esc(body.error || 'Revisá los datos e intentá de nuevo.')}</p><p><a href="/contacto#formulario">Volver al formulario</a></p></body></html>`;
  return new Response(html, { status, headers: { 'content-type': 'text/html; charset=utf-8' } });
}

export const POST: APIRoute = async ({ request }) => {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(request, 400, { ok: false, error: 'El formulario llegó vacío.' });
  }
  const get = (k: string) => String(form.get(k) ?? '').trim();

  // Trampas anti-spam: respondemos "ok" para no darle pistas al bot.
  const t = Number(get('t'));
  if (get('sitio_web') || (t && Date.now() - t < MIN_FILL_MS)) return reply(request, 200, { ok: true });

  const nombre = get('nombre').slice(0, 80);
  const contacto = get('contacto').slice(0, 120);
  const mensaje = get('mensaje').slice(0, 1000);
  if (!nombre) return reply(request, 400, { ok: false, error: 'Falta tu nombre.' });
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contacto);
  const isPhone = (contacto.match(/\d/g) || []).length >= 8;
  if (!isEmail && !isPhone) return reply(request, 400, { ok: false, error: 'Dejanos un WhatsApp o un email válido.' });
  if (get('acepto') !== 'si') return reply(request, 400, { ok: false, error: 'Para enviarla tenés que aceptar la política de privacidad.' });

  const key = RESEND_API_KEY;
  const to = CONTACT_TO;
  const from = CONTACT_FROM || 'Web <onboarding@resend.dev>';
  if (!key || !to) {
    if (import.meta.env.DEV) {
      console.info('[contacto] Modo desarrollo: falta RESEND_API_KEY/CONTACT_TO, no se envió el email.');
      return reply(request, 200, { ok: true });
    }
    return reply(request, 500, { ok: false, error: 'El formulario no está configurado todavía.' });
  }

  const html = `<h2>Nueva consulta desde la web</h2>
<p><strong>Nombre:</strong> ${esc(nombre)}</p>
<p><strong>Contacto:</strong> ${esc(contacto)}</p>
<p><strong>Mensaje:</strong><br>${esc(mensaje || '(sin mensaje)').replace(/\n/g, '<br>')}</p>
<p style="color:#6B4A60;font-size:12px">La persona aceptó la política de privacidad. Datos sensibles (Ley 25.326): no reenviar ni guardar fuera del canal de atención.</p>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: to.split(',').map((s: string) => s.trim()),
        subject: `Consulta web: ${nombre}`,
        html,
        ...(isEmail ? { reply_to: contacto } : {}),
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}`);
  } catch (err) {
    console.error('[contacto] Error al enviar el email:', (err as Error).message);
    return reply(request, 502, { ok: false, error: 'No pudimos enviar tu consulta en este momento.' });
  }
  return reply(request, 200, { ok: true });
};
