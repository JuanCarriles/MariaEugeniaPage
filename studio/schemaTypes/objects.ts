/**
 * Tipos reutilizables. Los nombres de campo coinciden con lo que lee el sitio (src/lib/content.ts):
 * si cambiás un nombre acá, hay que cambiarlo también allá.
 */
import { defineArrayMember, defineField, defineType } from 'sanity';

/** Imagen con texto alternativo obligatorio (para lectores de pantalla y Google). */
export function imageField(name: string, title: string, description?: string) {
  return defineField({
    name,
    title,
    type: 'image',
    description,
    options: { hotspot: true },
    fields: [
      defineField({
        name: 'alt',
        title: 'Texto alternativo',
        type: 'string',
        description: 'Describí la foto en una frase, como se la contarías a alguien que no la ve.',
        validation: (rule) =>
          rule.custom((alt, ctx) => ((ctx.parent as { asset?: unknown })?.asset && !alt ? 'Falta describir la imagen.' : true)),
      }),
    ],
  });
}

/** Límite recomendado de caracteres: avisa, no bloquea. */
const tooLong = (max: number, what: string) => `Conviene que ${what} no pase de ${max} caracteres (Google corta el resto).`;

export const seo = defineType({
  name: 'seo',
  title: 'Google y redes sociales',
  type: 'object',
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({
      name: 'title',
      title: 'Título en Google',
      type: 'string',
      validation: (rule) => rule.max(65).warning(tooLong(65, 'el título')),
    }),
    defineField({
      name: 'description',
      title: 'Descripción en Google',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(160).warning(tooLong(160, 'la descripción')),
    }),
    imageField('ogImage', 'Imagen al compartir', 'Se ve cuando se comparte el link por WhatsApp o redes. Ideal 1200 × 630 px.'),
  ],
});

/** Texto con formato: subtítulos, listas, negrita, cursiva y enlaces (lo que el sitio sabe mostrar). */
export const richText = defineType({
  name: 'richText',
  title: 'Texto',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        { title: 'Párrafo', value: 'normal' },
        { title: 'Subtítulo', value: 'h2' },
        { title: 'Subtítulo chico', value: 'h3' },
        { title: 'Cita', value: 'blockquote' },
      ],
      lists: [
        { title: 'Viñetas', value: 'bullet' },
        { title: 'Numerada', value: 'number' },
      ],
      marks: {
        decorators: [
          { title: 'Negrita', value: 'strong' },
          { title: 'Cursiva', value: 'em' },
        ],
        annotations: [
          defineArrayMember({
            name: 'link',
            title: 'Enlace',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'Dirección',
                type: 'url',
                description: 'Una página del sitio (por ejemplo /tratamientos) o una dirección completa (https://…).',
                validation: (rule) =>
                  rule.required().uri({ allowRelative: true, scheme: ['http', 'https', 'mailto', 'tel'] }),
              }),
            ],
          }),
        ],
      },
    }),
  ],
});

export const link = defineType({
  name: 'link',
  title: 'Enlace',
  type: 'object',
  fields: [
    defineField({ name: 'label', title: 'Texto del enlace', type: 'string' }),
    defineField({
      name: 'path',
      title: 'Lleva a',
      type: 'string',
      description: 'Una página del sitio, por ejemplo /blog o /abordaje-integral.',
      validation: (rule) =>
        rule.custom((v) => (!v || /^\/[a-z0-9\-/]*$/.test(v) ? true : 'Tiene que empezar con / y usar minúsculas y guiones.')),
    }),
  ],
});

export const position = defineType({
  name: 'position',
  title: 'Posición en el mapa',
  type: 'object',
  description: 'En porcentaje del lienzo: x de izquierda a derecha, y de arriba abajo (0 a 100).',
  options: { columns: 2 },
  fields: [
    defineField({ name: 'x', title: 'Horizontal (x)', type: 'number', validation: (r) => r.min(0).max(100) }),
    defineField({ name: 'y', title: 'Vertical (y)', type: 'number', validation: (r) => r.min(0).max(100) }),
  ],
});

export const step = defineType({
  name: 'step',
  title: 'Paso',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Título', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'text', title: 'Texto', type: 'text', rows: 2 }),
  ],
  preview: { select: { title: 'title', subtitle: 'text' } },
});

export const faq = defineType({
  name: 'faq',
  title: 'Pregunta frecuente',
  type: 'object',
  fields: [
    defineField({ name: 'question', title: 'Pregunta', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'answer', title: 'Respuesta', type: 'text', rows: 3 }),
  ],
  preview: { select: { title: 'question', subtitle: 'answer' } },
});

/** Íconos disponibles en el sitio (src/components/Icon.astro). */
export const ICONS = [
  { title: 'Lupa (estudios)', value: 'lupa' },
  { title: 'Hoja (plantas)', value: 'hoja' },
  { title: 'Raíz', value: 'raiz' },
  { title: 'Escudo (defensas)', value: 'escudo' },
  { title: 'Gota', value: 'gota' },
  { title: 'Suero', value: 'suero' },
  { title: 'Olas', value: 'ola' },
  { title: 'Libro', value: 'libro' },
  { title: 'Diálogo (escucha)', value: 'escucho' },
  { title: 'Plan', value: 'plan' },
  { title: 'Hilo (acompañar)', value: 'acompano' },
];

export const pillar = defineType({
  name: 'pillar',
  title: 'Pilar',
  type: 'object',
  fields: [
    defineField({ name: 'icon', title: 'Ícono', type: 'string', options: { list: ICONS } }),
    defineField({ name: 'title', title: 'Título', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'text', title: 'Texto', type: 'text', rows: 2 }),
  ],
  preview: { select: { title: 'title', subtitle: 'text' } },
});

export const option = defineType({
  name: 'option',
  title: 'Opción',
  type: 'object',
  fields: [
    defineField({
      name: 'symptom',
      title: 'Cómo se siente',
      type: 'reference',
      to: [{ type: 'symptom' }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'goesTo',
      title: 'Lleva a',
      type: 'reference',
      to: [{ type: 'journeyStation' }],
      description: 'Normalmente, "Te entiendo".',
    }),
  ],
  preview: { select: { title: 'symptom.label' } },
});

export const scene = defineType({
  name: 'scene',
  title: 'Escena',
  type: 'object',
  fields: [
    defineField({
      name: 'anchor',
      title: 'Identificador en la dirección',
      type: 'string',
      description: 'Aparece al final del link (…/sobre-mi#el-mar). Minúsculas y guiones. Si lo cambiás, los links viejos a esta escena dejan de funcionar.',
      validation: (r) => r.required().regex(/^[a-z0-9-]+$/, { name: 'minúsculas y guiones' }),
    }),
    defineField({ name: 'label', title: 'Nombre corto', type: 'string', description: 'Se usa en los botones y en el indicador.' }),
    defineField({ name: 'heading', title: 'Título', type: 'string' }),
    defineField({ name: 'text', title: 'Texto', type: 'text', rows: 3 }),
    defineField({ name: 'ctaLabel', title: 'Botón para seguir', type: 'string', description: 'Dice adónde lleva, por ejemplo "Te acompaño →".' }),
    imageField('image', 'Imagen'),
  ],
  preview: { select: { title: 'heading', subtitle: 'label', media: 'image' } },
});

export const objectTypes = [seo, richText, link, position, step, faq, pillar, option, scene];
