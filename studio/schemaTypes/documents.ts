/**
 * Documentos del sitio. Los nombres de campo coinciden con src/lib/content.ts y con src/data/seed.ts.
 */
import { defineArrayMember, defineField, defineType, type ConditionalPropertyCallback } from 'sanity';
import BookIcon from '@sanity/icons/Book';
import CaseIcon from '@sanity/icons/Case';
import CogIcon from '@sanity/icons/Cog';
import CommentIcon from '@sanity/icons/Comment';
import DocumentTextIcon from '@sanity/icons/DocumentText';
import HeartIcon from '@sanity/icons/Heart';
import MarkerIcon from '@sanity/icons/Marker';
import PinIcon from '@sanity/icons/Pin';
import StarIcon from '@sanity/icons/Star';
import TagIcon from '@sanity/icons/Tag';
import UsersIcon from '@sanity/icons/Users';
import BulbOutlineIcon from '@sanity/icons/BulbOutline';
import EnvelopeIcon from '@sanity/icons/Envelope';
import { imageField } from './objects';
import { PaletteInput, paletteList } from './PaletteInput';

const slugField = (source: string, description?: string) =>
  defineField({
    name: 'slug',
    title: 'Dirección (slug)',
    type: 'slug',
    description: description ?? 'Es la parte final del link. Si la cambiás después de publicar, los links viejos dejan de funcionar.',
    options: { source, maxLength: 80 },
    validation: (r) => r.required(),
  });

const orderField = defineField({
  name: 'order',
  title: 'Orden',
  type: 'number',
  description: 'Los números más chicos aparecen primero.',
});

/* ───────────────────────── Configuración ───────────────────────── */

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Configuración del sitio',
  type: 'document',
  icon: CogIcon,
  groups: [
    { name: 'datos', title: 'Datos', default: true },
    { name: 'whatsapp', title: 'WhatsApp' },
    { name: 'seo', title: 'Google' },
  ],
  fields: [
    defineField({ name: 'name', title: 'Nombre completo', type: 'string', group: 'datos', validation: (r) => r.required() }),
    defineField({ name: 'firstName', title: 'Nombre de pila', type: 'string', group: 'datos' }),
    defineField({ name: 'profession', title: 'Profesión', type: 'string', group: 'datos' }),
    defineField({ name: 'specialty', title: 'Especialidad', type: 'string', group: 'datos' }),
    defineField({
      name: 'license',
      title: 'Matrícula',
      type: 'string',
      group: 'datos',
      description: 'Se muestra en todo el sitio (obligatorio por ley).',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'yearsOfExperience', title: 'Años de experiencia', type: 'number', group: 'datos' }),
    defineField({ name: 'instagram', title: 'Usuario de Instagram', type: 'string', group: 'datos', description: 'Sin la @.' }),
    defineField({ name: 'email', title: 'Email de contacto', type: 'string', group: 'datos' }),
    defineField({ name: 'coreMessage', title: 'Mensaje central', type: 'string', group: 'datos' }),
    defineField({
      name: 'disclaimer',
      title: 'Aviso legal',
      type: 'string',
      group: 'datos',
      description: 'Aparece al pie de cada estación.',
    }),
    defineField({ name: 'virtualConsultation', title: 'Consulta virtual', type: 'string', group: 'datos' }),
    imageField('logo', 'Logo'),
    defineField({
      name: 'whatsappNumber',
      title: 'Número de WhatsApp',
      type: 'string',
      group: 'whatsapp',
      description: 'Solo números, con código de país y sin el 15. Ejemplo: 5493816627980.',
      validation: (r) => r.required().regex(/^\d{10,15}$/, { name: 'solo números' }),
    }),
    defineField({
      name: 'whatsappDisplay',
      title: 'Número como se muestra',
      type: 'string',
      group: 'whatsapp',
      description: 'Ejemplo: +54 9 381 662-7980.',
    }),
    defineField({
      name: 'whatsappDefault',
      title: 'Mensaje de WhatsApp por defecto',
      type: 'text',
      rows: 2,
      group: 'whatsapp',
      description: 'El que se usa cuando la persona no eligió cómo se siente.',
    }),
    defineField({
      name: 'whatsappTemplate',
      title: 'Mensaje de WhatsApp personalizado',
      type: 'text',
      rows: 3,
      group: 'whatsapp',
      description:
        'Se arma con lo que eligió en "¿Cómo te sentís hoy?". {sintomas} se reemplaza por lo que eligió y {tratamiento} por el tratamiento sugerido.',
      validation: (r) =>
        r.custom((v) => (!v || v.includes('{sintomas}') ? true : 'Tiene que incluir {sintomas}.')),
    }),
    defineField({ name: 'defaultSeo', title: 'Google (por defecto)', type: 'seo', group: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Configuración del sitio' }) },
});

/* ───────────────────────── Recorrido ───────────────────────── */

/** Qué campos usa cada estación (según su página en src/pages). Los demás se ocultan. */
const USES: Record<string, string[]> = {
  '/': ['eyebrow', 'heading', 'intro', 'question', 'questionHint', 'options', 'ctaLabel', 'ctaLabelEmpty', 'images'],
  '/te-entiendo': ['heading', 'quotes', 'closing', 'ctaLabel', 'secondaryLink'],
  '/por-donde-empezar': ['heading', 'headingPersonalized', 'lead', 'intro', 'closing', 'ctaLabel'],
  '/como-trabajo': ['heading', 'scenes', 'ctaLabel', 'secondaryLink'],
  '/sobre-mi': ['heading', 'scenes', 'ctaLabel'],
  '/donde-atiendo': ['heading', 'scenes', 'ctaLabel'],
  '/contacto': ['heading', 'intro', 'scenes', 'ctaLabel', 'secondaryLink'],
};
const onlyFor =
  (name: string): ConditionalPropertyCallback =>
  ({ document }) =>
    !USES[String(document?.path ?? '')]?.includes(name);

const withoutOldImage: ConditionalPropertyCallback = ({ document }) => !document?.image;

export const journeyStation = defineType({
  name: 'journeyStation',
  title: 'Estación del recorrido',
  type: 'document',
  icon: MarkerIcon,
  description: 'Cada estación tiene su página. No se pueden crear ni borrar desde acá: eso se hace en el código.',
  groups: [
    { name: 'contenido', title: 'Contenido', default: true },
    { name: 'mapa', title: 'Mapa' },
    { name: 'seo', title: 'Google' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Nombre',
      type: 'string',
      description: 'Aparece en el indicador de abajo y en el mapa.',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'eyebrow', title: 'Saludo', type: 'string', group: 'contenido', hidden: onlyFor('eyebrow') }),
    defineField({ name: 'heading', title: 'Título', type: 'string', group: 'contenido', hidden: onlyFor('heading') }),
    defineField({
      name: 'headingPersonalized',
      title: 'Título cuando eligió cómo se siente',
      type: 'string',
      group: 'contenido',
      hidden: onlyFor('headingPersonalized'),
    }),
    defineField({
      name: 'lead',
      title: 'Texto antes de las tarjetas',
      description: 'Se ve debajo del título cuando la visitante todavía no eligió cómo se siente.',
      type: 'string',
      group: 'contenido',
      hidden: onlyFor('lead'),
    }),
    defineField({ name: 'intro', title: 'Bajada', type: 'text', rows: 2, group: 'contenido', hidden: onlyFor('intro') }),
    defineField({ name: 'question', title: 'Pregunta', type: 'string', group: 'contenido', hidden: onlyFor('question') }),
    defineField({ name: 'questionHint', title: 'Ayuda de la pregunta', type: 'string', group: 'contenido', hidden: onlyFor('questionHint') }),
    defineField({
      name: 'options',
      title: 'Opciones ("burbujas")',
      type: 'array',
      group: 'contenido',
      hidden: onlyFor('options'),
      description: 'Si queda vacío, se muestran todas las de "Cómo te sentís".',
      of: [defineArrayMember({ type: 'option' })],
    }),
    defineField({
      name: 'quotes',
      title: 'Frases de pacientes',
      type: 'array',
      group: 'contenido',
      hidden: onlyFor('quotes'),
      description: 'Escribí "[validar]" al final de las que todavía tengas que confirmar: no se publica.',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({ name: 'closing', title: 'Cierre', type: 'string', group: 'contenido', hidden: onlyFor('closing') }),
    defineField({
      name: 'scenes',
      title: 'Escenas',
      type: 'array',
      group: 'contenido',
      hidden: onlyFor('scenes'),
      description: 'La estación se recorre de a una escena por vez.',
      of: [defineArrayMember({ type: 'scene' })],
    }),
    defineField({
      name: 'ctaLabel',
      title: 'Botón principal',
      type: 'string',
      group: 'contenido',
      hidden: onlyFor('ctaLabel'),
      description: 'Dice exactamente adónde lleva, por ejemplo "Ver cómo es la consulta →".',
    }),
    defineField({
      name: 'ctaLabelEmpty',
      title: 'Botón cuando no eligió nada',
      type: 'string',
      group: 'contenido',
      hidden: onlyFor('ctaLabelEmpty'),
    }),
    defineField({ name: 'secondaryLink', title: 'Enlace secundario', type: 'link', group: 'contenido', hidden: onlyFor('secondaryLink') }),
    defineField({
      name: 'images',
      title: 'Fotos del carrusel',
      type: 'array',
      group: 'contenido',
      hidden: onlyFor('images'),
      description:
        'Van pasando solas, de a una, cada 6 segundos (en el orden de la lista: arrastrá para cambiarlo). La primera es la que se ve al entrar: que sea el retrato mirando a cámara. Vertical 4:5, mínimo 1600 × 2000 px.',
      options: { layout: 'grid' },
      of: [defineArrayMember(imageField('image', 'Foto'))],
      validation: (r) => r.max(6).warning('Con más de 6 fotos, casi nadie llega a ver las últimas.'),
    }),
    // Campo anterior (una sola foto). Se mantiene oculto para no perder lo cargado: el sitio la usa si el carrusel está vacío.
    { ...imageField('image', 'Foto (anterior)'), group: 'contenido', hidden: withoutOldImage },
    defineField({
      name: 'path',
      title: 'Dirección',
      type: 'string',
      group: 'mapa',
      readOnly: true,
      description: 'La define el código del sitio.',
    }),
    defineField({
      name: 'kind',
      title: 'Tipo',
      type: 'string',
      group: 'mapa',
      readOnly: true,
      options: { list: [{ title: 'Estación del recorrido', value: 'station' }, { title: 'Página (isla del mapa)', value: 'page' }] },
    }),
    defineField({ ...orderField, group: 'mapa', readOnly: true }),
    defineField({
      name: 'color',
      title: 'Color de la isla',
      type: 'string',
      group: 'mapa',
      options: {
        list: [
          { title: 'Rosa nube', value: 'nube' },
          { title: 'Papel', value: 'papel' },
          { title: 'Agua', value: 'agua' },
          { title: 'Laguna profunda', value: 'profunda' },
        ],
        layout: 'radio',
        direction: 'horizontal',
      },
    }),
    defineField({ name: 'position', title: 'Posición en el mapa', type: 'position', group: 'mapa' }),
    defineField({
      name: 'branchFrom',
      title: 'Sale de',
      type: 'reference',
      group: 'mapa',
      to: [{ type: 'journeyStation' }],
      description: 'Solo para las páginas: de qué estación sale el hilo en el mapa.',
      hidden: ({ document }) => document?.kind !== 'page',
    }),
    defineField({ name: 'seo', title: 'Google', type: 'seo', group: 'seo', hidden: ({ document }) => document?.kind === 'page' }),
  ],
  orderings: [{ title: 'Orden del recorrido', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', path: 'path', order: 'order', kind: 'kind' },
    prepare: ({ title, path, order, kind }) => ({
      title: kind === 'station' && order ? `${order}. ${title}` : title,
      subtitle: path,
    }),
  },
});

export const symptom = defineType({
  name: 'symptom',
  title: 'Cómo te sentís',
  type: 'document',
  icon: HeartIcon,
  description: 'Las opciones de "¿Cómo te sentís hoy?" en el inicio.',
  fields: [
    defineField({
      name: 'label',
      title: 'Texto de la burbuja',
      type: 'string',
      description: 'Completa la frase "Me siento…", en minúscula. Ejemplo: "sin energía".',
      validation: (r) => r.required(),
    }),
    slugField('label', 'Identificador interno. Si lo cambiás, las visitantes que ya lo eligieron lo pierden.'),
    orderField,
    defineField({
      name: 'phrase',
      title: 'Frase en "Te entiendo"',
      type: 'string',
      description: 'Cómo lo diría una paciente. Agregá "[validar]" al final si falta confirmarla: no se publica.',
    }),
    defineField({
      name: 'whatsappFragment',
      title: 'Para el mensaje de WhatsApp',
      type: 'string',
      description: 'Va después de "Últimamente…". Ejemplo: "me siento sin energía".',
    }),
    defineField({
      name: 'treatments',
      title: 'Tratamientos que le sugerimos',
      type: 'array',
      description: 'En orden de prioridad: el primero es el que más le sugerimos.',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'treatment' }] })],
    }),
  ],
  orderings: [{ title: 'Orden', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'label', subtitle: 'phrase' } },
});

/* ───────────────────────── Tratamientos ───────────────────────── */

export const treatment = defineType({
  name: 'treatment',
  title: 'Tratamiento',
  type: 'document',
  icon: StarIcon,
  groups: [
    { name: 'resumen', title: 'Resumen', default: true },
    { name: 'pagina', title: 'Página' },
    { name: 'seo', title: 'Google' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Nombre', type: 'string', group: 'resumen', validation: (r) => r.required() }),
    defineField({
      name: 'shortTitle',
      title: 'Nombre corto',
      type: 'string',
      group: 'resumen',
      description: 'Para las pelotitas del inicio y el mapa. Una o dos palabras.',
      validation: (r) => r.max(22).warning('Si es más largo, puede no entrar en la pelotita.'),
    }),
    { ...slugField('title'), group: 'resumen' },
    defineField({
      name: 'featured',
      title: 'Destacado',
      type: 'boolean',
      group: 'resumen',
      initialValue: false,
      description: 'Los destacados aparecen primero y más grandes.',
    }),
    defineField({
      name: 'orbColor',
      title: 'Color de la pelotita',
      type: 'string',
      group: 'resumen',
      description:
        'El relleno de la pelotita del inicio. El texto se pone claro u oscuro solo, para que se lea. ' +
        '"Automático" usa los colores de siempre, que van rotando. El verde laguna no está porque ningún texto se lee bien encima.',
      options: { list: paletteList(['papel', 'nube', 'agua', 'orquidea', 'profunda', 'ciruela']) },
      components: { input: PaletteInput },
    }),
    defineField({
      name: 'orbBorder',
      title: 'Borde de la pelotita',
      type: 'string',
      group: 'resumen',
      description: 'Elegí uno distinto del relleno, sobre todo si la pelotita es clara. "Automático" la deja con borde blanco.',
      options: { list: paletteList(['papel', 'nube', 'agua', 'orquidea', 'laguna', 'profunda', 'ciruela']) },
      components: { input: PaletteInput },
      validation: (r) =>
        r.custom((border, ctx) => {
          const fill = (ctx.document as { orbColor?: string } | undefined)?.orbColor;
          return border && fill && border === fill
            ? 'Es el mismo color que el relleno: el borde no se va a ver.'
            : true;
        }).warning(),
    }),
    {
      ...orderField,
      group: 'resumen',
      description: 'Los números más chicos aparecen primero: en las pelotitas del inicio, en el mapa y en la lista de tratamientos.',
    },
    defineField({ name: 'summary', title: 'Resumen', type: 'text', rows: 2, group: 'resumen' }),
    { ...imageField('image', 'Imagen principal'), group: 'resumen' },
    defineField({ name: 'forWhom', title: 'Para quién es', type: 'text', rows: 3, group: 'pagina' }),
    defineField({
      name: 'patientQuotes',
      title: 'Frases de pacientes',
      type: 'array',
      group: 'pagina',
      description: 'Agregá "[validar]" al final de las que falte confirmar: no se publica.',
      of: [defineArrayMember({ type: 'string' })],
    }),
    defineField({ name: 'steps', title: 'Cómo es, paso a paso', type: 'array', group: 'pagina', of: [defineArrayMember({ type: 'step' })] }),
    defineField({ name: 'includes', title: 'Qué puede incluir', type: 'array', group: 'pagina', of: [defineArrayMember({ type: 'string' })] }),
    defineField({ name: 'faqs', title: 'Preguntas frecuentes', type: 'array', group: 'pagina', of: [defineArrayMember({ type: 'faq' })] }),
    defineField({
      name: 'gallery',
      title: 'Galería',
      type: 'array',
      group: 'pagina',
      of: [defineArrayMember(imageField('image', 'Imagen'))],
    }),
    defineField({
      name: 'whatsappMessage',
      title: 'Mensaje de WhatsApp',
      type: 'text',
      rows: 2,
      group: 'pagina',
      description: 'El que se arma al tocar "Consultar por WhatsApp" en esta página.',
    }),
    defineField({ name: 'seo', title: 'Google', type: 'seo', group: 'seo' }),
  ],
  orderings: [{ title: 'Orden', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', featured: 'featured', media: 'image' },
    prepare: ({ title, featured, media }) => ({ title, subtitle: featured ? 'Destacado' : undefined, media }),
  },
});

/* ───────────────────────── Consultorios, obras sociales, formación ───────────────────────── */

export const location = defineType({
  name: 'location',
  title: 'Consultorio',
  type: 'document',
  icon: PinIcon,
  fields: [
    defineField({ name: 'name', title: 'Nombre', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'address', title: 'Dirección', type: 'string' }),
    defineField({ name: 'city', title: 'Ciudad', type: 'string' }),
    defineField({ name: 'province', title: 'Provincia', type: 'string', initialValue: 'Tucumán' }),
    defineField({ name: 'schedule', title: 'Días y horarios', type: 'text', rows: 2 }),
    defineField({ name: 'phone', title: 'Teléfono', type: 'string' }),
    defineField({
      name: 'mapUrl',
      title: 'Link de Google Maps',
      type: 'url',
      description: 'En Google Maps: Compartir → Copiar vínculo.',
    }),
    imageField('image', 'Foto del consultorio'),
    orderField,
  ],
  orderings: [{ title: 'Orden', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'city', media: 'image' } },
});

export const insurance = defineType({
  name: 'insurance',
  title: 'Obra social',
  type: 'document',
  icon: CaseIcon,
  fields: [
    defineField({ name: 'name', title: 'Nombre', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'directProvider', title: 'Prestadora directa', type: 'boolean', initialValue: false }),
    defineField({ name: 'note', title: 'Aclaración', type: 'string' }),
    orderField,
  ],
  orderings: [{ title: 'Orden', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'name', direct: 'directProvider' },
    prepare: ({ title, direct }) => ({ title, subtitle: direct ? 'Prestadora directa' : undefined }),
  },
});

export const credential = defineType({
  name: 'credential',
  title: 'Formación',
  type: 'document',
  icon: BookIcon,
  fields: [
    defineField({ name: 'title', title: 'Título o actividad', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'institution', title: 'Institución o lugar', type: 'string' }),
    defineField({ name: 'year', title: 'Año', type: 'string' }),
    orderField,
  ],
  orderings: [{ title: 'Orden', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: {
    select: { title: 'title', institution: 'institution', year: 'year' },
    prepare: ({ title, institution, year }) => ({ title, subtitle: [institution, year].filter(Boolean).join(' · ') }),
  },
});

/* ───────────────────────── Testimonios ───────────────────────── */

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonio',
  type: 'document',
  icon: CommentIcon,
  description: 'Solo se publican los que tienen el consentimiento marcado.',
  fields: [
    defineField({
      name: 'initials',
      title: 'Iniciales',
      type: 'string',
      description: 'Nunca el nombre completo. Ejemplo: "M. G."',
      validation: (r) => r.required().max(8),
    }),
    defineField({ name: 'text', title: 'Testimonio', type: 'text', rows: 4, validation: (r) => r.required() }),
    defineField({ name: 'treatment', title: 'Tratamiento', type: 'reference', to: [{ type: 'treatment' }] }),
    defineField({
      name: 'consentObtained',
      title: 'Tengo su consentimiento por escrito para publicarlo',
      type: 'boolean',
      initialValue: false,
      description: 'Sin esto marcado, el testimonio no aparece en el sitio.',
    }),
    defineField({
      name: 'consentDate',
      title: 'Fecha del consentimiento',
      type: 'date',
      hidden: ({ parent }) => !parent?.consentObtained,
      validation: (r) =>
        r.custom((v, ctx) => ((ctx.parent as { consentObtained?: boolean })?.consentObtained && !v ? 'Anotá la fecha del consentimiento.' : true)),
    }),
  ],
  preview: {
    select: { title: 'initials', subtitle: 'text', ok: 'consentObtained' },
    prepare: ({ title, subtitle, ok }) => ({ title: `${title}${ok ? '' : ' · sin consentimiento (no se publica)'}`, subtitle }),
  },
});

/* ───────────────────────── Blog ───────────────────────── */

export const category = defineType({
  name: 'category',
  title: 'Categoría',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({ name: 'title', title: 'Nombre', type: 'string', validation: (r) => r.required() }),
    slugField('title'),
  ],
});

export const post = defineType({
  name: 'post',
  title: 'Nota del blog',
  type: 'document',
  icon: DocumentTextIcon,
  groups: [
    { name: 'nota', title: 'Nota', default: true },
    { name: 'seo', title: 'Google' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Título', type: 'string', group: 'nota', validation: (r) => r.required() }),
    { ...slugField('title'), group: 'nota' },
    defineField({
      name: 'excerpt',
      title: 'Resumen',
      type: 'text',
      rows: 2,
      group: 'nota',
      description: 'Una o dos frases. Se ve en la lista de notas.',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Fecha de publicación',
      type: 'date',
      group: 'nota',
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (r) => r.required(),
    }),
    defineField({ name: 'category', title: 'Categoría', type: 'reference', group: 'nota', to: [{ type: 'category' }] }),
    defineField({
      name: 'treatments',
      title: 'Tratamientos relacionados',
      type: 'array',
      group: 'nota',
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'treatment' }] })],
    }),
    { ...imageField('image', 'Imagen principal'), group: 'nota' },
    defineField({ name: 'body', title: 'Texto', type: 'richText', group: 'nota' }),
    defineField({ name: 'seo', title: 'Google', type: 'seo', group: 'seo' }),
  ],
  orderings: [{ title: 'Más recientes', name: 'fecha', by: [{ field: 'publishedAt', direction: 'desc' }] }],
  preview: { select: { title: 'title', subtitle: 'publishedAt', media: 'image' } },
});

/* ───────────────────────── Páginas ───────────────────────── */

export const approachPage = defineType({
  name: 'approachPage',
  title: 'Abordaje integral',
  type: 'document',
  icon: BulbOutlineIcon,
  groups: [
    { name: 'pagina', title: 'Página', default: true },
    { name: 'seo', title: 'Google' },
  ],
  fields: [
    defineField({ name: 'title', title: 'Título', type: 'string', group: 'pagina' }),
    defineField({ name: 'intro', title: 'Bajada', type: 'text', rows: 3, group: 'pagina' }),
    { ...imageField('image', 'Imagen'), group: 'pagina' },
    defineField({ name: 'pillars', title: 'Pilares', type: 'array', group: 'pagina', of: [defineArrayMember({ type: 'pillar' })] }),
    defineField({ name: 'body', title: 'Texto', type: 'richText', group: 'pagina' }),
    defineField({ name: 'seo', title: 'Google', type: 'seo', group: 'seo' }),
  ],
  preview: { prepare: () => ({ title: 'Abordaje integral' }) },
});

export const contactPage = defineType({
  name: 'contactPage',
  title: 'Textos de contacto',
  type: 'document',
  icon: EnvelopeIcon,
  fields: [
    defineField({ name: 'whatsappIntro', title: 'Texto sobre el mensaje de WhatsApp', type: 'string' }),
    defineField({ name: 'whatsappButton', title: 'Botón de WhatsApp', type: 'string' }),
  ],
  preview: { prepare: () => ({ title: 'Textos de contacto' }) },
});

export const legalPage = defineType({
  name: 'legalPage',
  title: 'Texto legal',
  type: 'document',
  icon: UsersIcon,
  fields: [
    defineField({ name: 'title', title: 'Título', type: 'string', validation: (r) => r.required() }),
    slugField('title', 'La política de privacidad tiene que tener "privacidad".'),
    defineField({ name: 'updated', title: 'Última actualización', type: 'date' }),
    defineField({ name: 'body', title: 'Texto', type: 'richText' }),
    defineField({ name: 'seo', title: 'Google', type: 'seo' }),
  ],
  preview: { select: { title: 'title', subtitle: 'updated' } },
});

export const documentTypes = [
  siteSettings, journeyStation, symptom, treatment, location, insurance, credential,
  testimonial, category, post, approachPage, contactPage, legalPage,
];
