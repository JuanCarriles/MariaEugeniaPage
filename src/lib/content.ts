/**
 * Capa de contenido.
 * - Con PUBLIC_SANITY_PROJECT_ID: trae todos los documentos publicados de Sanity en el build.
 * - Sin él: usa el contenido semilla (src/data/seed.ts), que tiene la misma forma.
 * En ambos casos el mismo resolvedor arma los objetos que usan las páginas.
 */
import { createClient } from '@sanity/client';
import { seedDocuments } from '../data/seed';
import type { IslandColor, IslandInput } from './world';

type Raw = Record<string, any> & { _id: string; _type: string };

export interface Img {
  url: string;
  width: number;
  height: number;
  alt: string;
  lqip?: string;
}
export interface Seo {
  title?: string;
  description?: string;
  ogImage?: Img;
}
export interface Settings {
  name: string;
  firstName: string;
  profession: string;
  specialty: string;
  license: string;
  yearsOfExperience: number;
  whatsappNumber: string;
  whatsappDisplay: string;
  instagram: string;
  email?: string;
  coreMessage: string;
  disclaimer: string;
  whatsappDefault: string;
  whatsappTemplate: string;
  virtualConsultation?: string;
  logo?: Img;
  defaultSeo: Seo;
}
export interface Treatment {
  id: string;
  title: string;
  shortTitle: string;
  slug: string;
  featured: boolean;
  /** Colores de la pelotita del inicio (nombres de la paleta). Vacíos: los de siempre. */
  orbColor?: string;
  orbBorder?: string;
  order: number;
  summary: string;
  forWhom: string;
  patientQuotes: string[];
  steps: { title: string; text: string }[];
  includes: string[];
  faqs: { question: string; answer: string }[];
  image?: Img;
  gallery: Img[];
  whatsappMessage: string;
  seo: Seo;
}
export interface Symptom {
  id: string;
  slug: string;
  label: string;
  phrase: string;
  whatsappFragment: string;
  treatments: string[]; // slugs, en orden de prioridad
}
export interface Scene {
  anchor: string;
  label: string;
  heading: string;
  text: string;
  ctaLabel?: string;
  image?: Img;
}
export interface Station extends IslandInput {
  eyebrow?: string;
  heading?: string;
  headingPersonalized?: string;
  lead?: string;
  intro?: string;
  question?: string;
  questionHint?: string;
  options: { symptom: string; goesTo?: string }[];
  quotes: string[];
  closing?: string;
  ctaLabel?: string;
  ctaLabelEmpty?: string;
  secondaryLink?: { label: string; path: string };
  scenes: Scene[];
  image?: Img;
  /** Carrusel del hero. Si está vacío y hay una foto suelta (campo anterior), queda esa sola. */
  images: Img[];
  seo: Seo;
}
export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  schedule?: string;
  mapUrl?: string;
  phone?: string;
  image?: Img;
}
export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  publishedAt: string;
  /** Última edición en Sanity (AAAA-MM-DD); sin Sanity, igual a publishedAt */
  updatedAt: string;
  category?: { title: string; slug: string };
  treatments: string[];
  body: any[];
  image?: Img;
  seo: Seo;
}
export interface Content {
  settings: Settings;
  islands: Station[];
  stations: Station[];
  symptoms: Symptom[];
  treatments: Treatment[];
  locations: Location[];
  insurances: { name: string; directProvider: boolean; note?: string }[];
  credentials: { title: string; institution: string; year?: string }[];
  approach: Raw & { pillars: { icon: string; title: string; text: string }[]; body: any[]; seo: Seo; image?: Img };
  contact: Raw;
  privacy: Raw & { body: any[]; seo: Seo };
  posts: Post[];
  testimonials: { initials: string; text: string; treatment?: string }[];
}

const TYPES = [
  'siteSettings', 'journeyStation', 'symptom', 'treatment', 'location', 'insurance', 'credential',
  'testimonial', 'post', 'category', 'approachPage', 'contactPage', 'legalPage',
];

const env = import.meta.env;
const projectId = env.PUBLIC_SANITY_PROJECT_ID as string | undefined;
const dataset = (env.PUBLIC_SANITY_DATASET as string | undefined) || 'production';

export const usingSanity = Boolean(projectId);

async function fetchFromSanity(): Promise<{ docs: Raw[]; assets: Map<string, Raw> }> {
  const client = createClient({
    projectId: projectId!,
    dataset,
    apiVersion: '2025-02-19',
    useCdn: false,
    perspective: 'published',
    token: env.SANITY_READ_TOKEN || undefined,
  });
  const docs = await client.fetch<Raw[]>('*[_type in $types]', { types: TYPES });
  const refs = new Set<string>();
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') {
      const o = v as Record<string, unknown>;
      if (o.asset && typeof o.asset === 'object' && typeof (o.asset as any)._ref === 'string') refs.add((o.asset as any)._ref);
      Object.values(o).forEach(walk);
    }
  };
  walk(docs);
  const assetList = refs.size
    ? await client.fetch<Raw[]>('*[_type == "sanity.imageAsset" && _id in $ids]{_id, _type, url, metadata{dimensions, lqip}}', {
        ids: [...refs],
      })
    : [];
  return { docs, assets: new Map(assetList.map((a) => [a._id, a])) };
}

let cached: Promise<Content> | undefined;

export function getContent(): Promise<Content> {
  cached ??= (async () => {
    if (!projectId) return resolve(seedDocuments as Raw[], new Map());
    const { docs, assets } = await fetchFromSanity();
    // Resguardo: si el dataset todavía está vacío (no se importó la semilla), el sitio no se rompe.
    if (!docs.some((d) => d._type === 'journeyStation')) {
      console.warn(
        `[contenido] El dataset "${dataset}" de Sanity no tiene estaciones publicadas o falta SANITY_READ_TOKEN (sin token, Sanity no muestra los documentos con punto en el ID): se usa el contenido semilla. ` +
          'Importalo con: npm run seed:export y luego, en studio/, npx sanity dataset import seed/seed.ndjson ' + dataset + ' --missing',
      );
      return resolve(seedDocuments as Raw[], new Map());
    }
    return resolve(docs, assets);
  })();
  return cached;
}

/** Las frases de pacientes llevan "[validar]" hasta que la doctora las confirma: es una nota interna, no se publica. */
const clean = (s: string) => s.replace(/\s*\[validar\]/gi, '').trim();

function resolve(docs: Raw[], assets: Map<string, Raw>): Content {
  const byId = new Map(docs.map((d) => [d._id, d]));
  const ofType = (t: string) => docs.filter((d) => d._type === t);
  const one = (t: string) => docs.find((d) => d._type === t) ?? ({ _id: t, _type: t } as Raw);
  const deref = (r: any) => (r?._ref ? byId.get(r._ref) : undefined);
  const byOrder = (a: Raw, b: Raw) => (a.order ?? 99) - (b.order ?? 99);

  const img = (field: any): Img | undefined => {
    const asset = field?.asset?._ref ? assets.get(field.asset._ref) : undefined;
    if (!asset?.url) return undefined;
    const dims = asset.metadata?.dimensions ?? {};
    return { url: asset.url, width: dims.width ?? 1200, height: dims.height ?? 1200, alt: field.alt ?? '', lqip: asset.metadata?.lqip };
  };
  const seo = (s: any): Seo => ({ title: s?.title, description: s?.description, ogImage: img(s?.ogImage) });

  const s = one('siteSettings');
  const settings: Settings = {
    name: s.name ?? '', firstName: s.firstName ?? '', profession: s.profession ?? '', specialty: s.specialty ?? '',
    license: s.license ?? '', yearsOfExperience: s.yearsOfExperience ?? 0,
    whatsappNumber: s.whatsappNumber ?? '', whatsappDisplay: s.whatsappDisplay ?? '', instagram: s.instagram ?? '',
    email: s.email, coreMessage: s.coreMessage ?? '', disclaimer: s.disclaimer ?? '',
    whatsappDefault: s.whatsappDefault ?? '', whatsappTemplate: s.whatsappTemplate ?? '',
    virtualConsultation: s.virtualConsultation, logo: img(s.logo), defaultSeo: seo(s.defaultSeo),
  };

  const treatments: Treatment[] = ofType('treatment').sort(byOrder).map((t) => ({
    id: t._id, title: t.title, shortTitle: t.shortTitle ?? t.title, slug: t.slug?.current, featured: !!t.featured,
    orbColor: t.orbColor, orbBorder: t.orbBorder,
    order: t.order ?? 99, summary: t.summary ?? '', forWhom: t.forWhom ?? '', patientQuotes: (t.patientQuotes ?? []).map(clean),
    steps: t.steps ?? [], includes: t.includes ?? [], faqs: t.faqs ?? [], image: img(t.image),
    gallery: (t.gallery ?? []).map(img).filter(Boolean) as Img[],
    whatsappMessage: t.whatsappMessage ?? settings.whatsappDefault, seo: seo(t.seo),
  }));
  const treatmentSlug = (r: any) => deref(r)?.slug?.current as string | undefined;

  const symptoms: Symptom[] = ofType('symptom').sort(byOrder).map((x) => ({
    id: x._id, slug: x.slug?.current, label: x.label, phrase: clean(x.phrase ?? ''), whatsappFragment: x.whatsappFragment ?? x.label,
    treatments: (x.treatments ?? []).map(treatmentSlug).filter(Boolean),
  }));

  const authored: Station[] = ofType('journeyStation').map((j) => ({
    id: j._id, path: j.path ?? '/', title: j.title ?? '', kind: j.kind === 'page' ? 'page' : 'station', order: j.order,
    color: (j.color ?? 'papel') as IslandColor, x: j.position?.x ?? 50, y: j.position?.y ?? 50, branchFrom: j.branchFrom?._ref,
    eyebrow: j.eyebrow, heading: j.heading, headingPersonalized: j.headingPersonalized, lead: j.lead, intro: j.intro,
    question: j.question, questionHint: j.questionHint,
    options: (j.options ?? []).map((o: any) => ({ symptom: deref(o.symptom)?.slug?.current, goesTo: deref(o.goesTo)?.path })),
    quotes: (j.quotes ?? []).map(clean), closing: j.closing, ctaLabel: j.ctaLabel, ctaLabelEmpty: j.ctaLabelEmpty,
    secondaryLink: j.secondaryLink?.path ? j.secondaryLink : undefined,
    scenes: (j.scenes ?? []).map((sc: any) => ({
      anchor: sc.anchor, label: sc.label ?? sc.heading, heading: sc.heading ?? '', text: sc.text ?? '', ctaLabel: sc.ctaLabel, image: img(sc.image),
    })),
    image: img(j.image),
    images: ((j.images?.length ? j.images : [j.image]) as any[]).map(img).filter(Boolean) as Img[],
    seo: seo(j.seo),
  }));
  // Islas de los tratamientos: se arman solas, una por tratamiento, alrededor de la isla "Tratamientos".
  // Así un tratamiento nuevo aparece en el mapa sin tocar nada más. (Las islas que existían a mano
  // para /tratamientos/... se ignoran: quedan en Sanity pero ya no se usan.)
  const hub = authored.find((i) => i.path === '/tratamientos');
  const treatmentIslands: Station[] = hub
    ? treatments.map((t, i) => ({
        id: `island.t-${t.slug}`, path: `/tratamientos/${t.slug}`, title: t.shortTitle, kind: 'page',
        color: i % 2 ? 'agua' : 'nube', x: hub.x, y: hub.y, branchFrom: hub.id, auto: true,
        options: [], quotes: [], scenes: [], images: [], seo: t.seo,
      }))
    : [];
  const islands: Station[] = [...authored.filter((i) => !i.path.startsWith('/tratamientos/')), ...treatmentIslands];
  const stations = islands.filter((i) => i.kind === 'station').sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const locations: Location[] = ofType('location').sort(byOrder).map((l) => ({
    id: l._id, name: l.name, address: l.address, city: l.city, province: l.province ?? 'Tucumán', schedule: l.schedule,
    mapUrl: l.mapUrl, phone: l.phone, image: img(l.image),
  }));

  const posts: Post[] = ofType('post')
    .filter((p) => p.slug?.current)
    .sort((a, b) => String(b.publishedAt ?? '').localeCompare(String(a.publishedAt ?? '')))
    .map((p) => {
      const cat = deref(p.category);
      return {
        id: p._id, title: p.title, slug: p.slug.current, excerpt: p.excerpt ?? '', publishedAt: p.publishedAt ?? '',
        updatedAt: String(p._updatedAt ?? p.publishedAt ?? '').slice(0, 10),
        category: cat ? { title: cat.title, slug: cat.slug?.current } : undefined,
        treatments: (p.treatments ?? []).map(treatmentSlug).filter(Boolean), body: p.body ?? [], image: img(p.image), seo: seo(p.seo),
      };
    });

  const approach = one('approachPage');
  const privacy = docs.find((d) => d._type === 'legalPage' && d.slug?.current === 'privacidad') ?? ({ _id: 'privacy', _type: 'legalPage', body: [] } as Raw);

  return {
    settings,
    islands,
    stations,
    symptoms,
    treatments,
    locations,
    insurances: ofType('insurance').sort(byOrder).map((i) => ({ name: i.name, directProvider: !!i.directProvider, note: i.note })),
    credentials: ofType('credential').sort(byOrder).map((c) => ({ title: c.title, institution: c.institution, year: c.year })),
    approach: { ...approach, pillars: approach.pillars ?? [], body: approach.body ?? [], seo: seo(approach.seo), image: img(approach.image) },
    contact: one('contactPage'),
    privacy: { ...privacy, body: privacy.body ?? [], seo: seo(privacy.seo) },
    posts,
    // Solo se publican los testimonios con consentimiento registrado.
    testimonials: ofType('testimonial')
      .filter((t) => t.consentObtained === true && t.text)
      .map((t) => ({ initials: t.initials, text: t.text, treatment: treatmentSlug(t.treatment) })),
  };
}

/** Datos mínimos que necesita el cliente (recorrido, personalización, WhatsApp). Sin textos largos. */
export function clientData(c: Content) {
  return {
    wa: { number: c.settings.whatsappNumber, def: c.settings.whatsappDefault, tpl: c.settings.whatsappTemplate },
    islands: c.islands.map((i) => ({
      id: i.id, path: i.path, title: i.title, kind: i.kind, order: i.order, color: i.color, x: i.x, y: i.y, branchFrom: i.branchFrom,
      auto: i.auto,
      scenes: i.scenes.map((s) => s.anchor),
    })),
    symptoms: c.symptoms.map((s) => ({ slug: s.slug, label: s.label, phrase: s.phrase, frag: s.whatsappFragment, t: s.treatments })),
    treatments: c.treatments.map((t) => ({ slug: t.slug, title: t.title, short: t.shortTitle, featured: t.featured })),
  };
}
export type ClientData = ReturnType<typeof clientData>;
