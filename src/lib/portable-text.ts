/** Render mínimo de Portable Text a HTML (párrafos, subtítulos, listas, cita, negrita, cursiva y links). */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function spans(block: any) {
  const defs = new Map<string, any>((block.markDefs ?? []).map((d: any) => [d._key, d]));
  return (block.children ?? [])
    .map((child: any) => {
      let html = esc(child.text ?? '').replace(/\n/g, '<br>');
      for (const mark of child.marks ?? []) {
        if (mark === 'strong') html = `<strong>${html}</strong>`;
        else if (mark === 'em') html = `<em>${html}</em>`;
        else {
          const def = defs.get(mark);
          if (def?._type === 'link' && def.href) {
            const external = /^https?:/.test(def.href);
            html = `<a href="${esc(def.href)}"${external ? ' rel="noopener" target="_blank"' : ''}>${html}</a>`;
          }
        }
      }
      return html;
    })
    .join('');
}

export function toHTML(blocks: any[] = []) {
  let out = '';
  let list: string | null = null;
  for (const b of blocks) {
    if (b._type !== 'block') continue;
    const tag = b.listItem === 'number' ? 'ol' : b.listItem ? 'ul' : null;
    if (list && list !== tag) {
      out += `</${list}>`;
      list = null;
    }
    if (tag) {
      if (!list) {
        out += `<${tag}>`;
        list = tag;
      }
      out += `<li>${spans(b)}</li>`;
      continue;
    }
    const style = b.style === 'h2' || b.style === 'h3' ? b.style : b.style === 'blockquote' ? 'blockquote' : 'p';
    out += `<${style}>${spans(b)}</${style}>`;
  }
  if (list) out += `</${list}>`;
  return out;
}

export function toPlainText(blocks: any[] = []) {
  return blocks
    .filter((b) => b._type === 'block')
    .map((b) => (b.children ?? []).map((c: any) => c.text).join(''))
    .join('\n\n');
}
