/**
 * Contenido semilla con la MISMA forma que los documentos de Sanity.
 * - El sitio lo usa cuando no hay PUBLIC_SANITY_PROJECT_ID configurado.
 * - `npm run seed:export` lo convierte en studio/seed/seed.ndjson para importarlo al Studio.
 * Todo lo que falta confirmar va entre [CORCHETES].
 */

type Doc = { _id: string; _type: string; [k: string]: unknown };

let keySeq = 0;
const key = () => `k${(keySeq++).toString(36).padStart(4, '0')}`;
const ref = (id: string) => ({ _type: 'reference', _ref: id, _key: key() });
const refOne = (id: string) => ({ _type: 'reference', _ref: id });
const slug = (current: string) => ({ _type: 'slug', current });

/** Texto simple → Portable Text. Párrafos separados por línea en blanco; "## " = subtítulo; "- " = viñeta. */
export function pt(src: string) {
  const blocks: unknown[] = [];
  for (const chunk of src.trim().split(/\n\s*\n/)) {
    const lines = chunk.trim().split('\n').map((l) => l.trim());
    if (lines.every((l) => l.startsWith('- '))) {
      for (const l of lines) {
        blocks.push({
          _type: 'block', _key: key(), style: 'normal', listItem: 'bullet', level: 1, markDefs: [],
          children: [{ _type: 'span', _key: key(), text: l.slice(2), marks: [] }],
        });
      }
      continue;
    }
    const text = lines.join(' ');
    const style = text.startsWith('## ') ? 'h2' : text.startsWith('### ') ? 'h3' : 'normal';
    blocks.push({
      _type: 'block', _key: key(), style, markDefs: [],
      children: [{ _type: 'span', _key: key(), text: text.replace(/^#{2,3} /, ''), marks: [] }],
    });
  }
  return blocks;
}

const seo = (title: string, description: string) => ({ _type: 'seo', title, description });

/* ───────────────────────── Configuración ───────────────────────── */

const settings: Doc = {
  _id: 'siteSettings',
  _type: 'siteSettings',
  name: 'Dra. María Eugenia Moyano',
  firstName: 'María Eugenia',
  profession: 'Tocoginecóloga',
  specialty: 'Ginecología integral y climaterio',
  license: 'MP 9275',
  yearsOfExperience: 8,
  whatsappNumber: '5493816627980',
  whatsappDisplay: '+54 9 381 662-7980',
  instagram: 'dramoyanomariaeugenia',
  email: '[completar email de contacto]',
  coreMessage: 'Te ayudo a redescubrirte potenciando tus mecanismos internos.',
  disclaimer: 'La información de este sitio no reemplaza una consulta médica.',
  whatsappDefault: 'Hola, María Eugenia. Vengo de tu web y me gustaría pedir un turno.',
  whatsappTemplate:
    'Hola, María Eugenia. Vengo de tu web. Últimamente {sintomas}. Me gustaría pedir un turno para hablar de {tratamiento}.',
  virtualConsultation: '[confirmar si hay consulta virtual]',
  defaultSeo: seo(
    'Dra. María Eugenia Moyano · Ginecología integral y climaterio en Tucumán',
    'Ginecóloga en San Miguel de Tucumán y Concepción. Climaterio, ginecología regenerativa y abordaje endovenoso, con escucha y sin juicio. MP 9275.',
  ),
};

/* ───────────────────────── Tratamientos ───────────────────────── */

const faqConsulta = {
  _key: key(),
  question: '¿Necesito una consulta antes?',
  answer: 'Sí. Toda indicación surge de una consulta previa y de tu evaluación.',
};

const treatments: Doc[] = [
  {
    _id: 'treatment.endovenoso',
    _type: 'treatment',
    title: 'Abordaje endovenoso',
    shortTitle: 'Endovenoso',
    slug: slug('abordaje-endovenoso'),
    featured: true,
    order: 1,
    summary: 'Sueroterapia, boost endovenosos y vitamina C endovenosa, indicados según tu evaluación.',
    forWhom:
      'Para mujeres que se sienten sin energía, que quieren recuperar el ritmo o que buscan un apoyo extra en una etapa exigente.',
    patientQuotes: ['Llego a la tarde sin pilas. [validar]', 'Quiero volver a rendir como antes. [validar]'],
    steps: [
      { _key: key(), title: 'Consulta y evaluación', text: 'Hablamos de cómo estás y revisamos tus estudios.' },
      { _key: key(), title: 'Indicación a tu medida', text: 'Si el abordaje endovenoso es para vos, definimos cuál y con qué frecuencia.' },
      { _key: key(), title: 'La sesión', text: 'Te sentás cómoda en el sillón mientras pasa el suero. Podés leer, descansar o charlar.' },
      { _key: key(), title: 'Seguimiento', text: 'Vemos cómo te sentís y ajustamos lo que haga falta.' },
    ],
    includes: ['Sueroterapia', 'Boost endovenosos', 'Vitamina C endovenosa'],
    faqs: [
      faqConsulta,
      { _key: key(), question: '¿Cuánto dura una sesión?', answer: '[respuesta a completar]' },
      { _key: key(), question: '¿Duele?', answer: '[respuesta a completar]' },
      { _key: key(), question: '¿Cada cuánto se hace?', answer: '[respuesta a completar]' },
    ],
    whatsappMessage: 'Hola, María Eugenia. Vengo de tu web y me gustaría consultar por el abordaje endovenoso.',
    seo: seo(
      'Abordaje endovenoso: sueroterapia y vitamina C · Dra. Moyano',
      'Sueroterapia, boost endovenosos y vitamina C endovenosa en Tucumán, siempre con indicación previa en consulta.',
    ),
  },
  {
    _id: 'treatment.regenerativa',
    _type: 'treatment',
    title: 'Ginecología regenerativa y funcional',
    shortTitle: 'Regenerativa',
    slug: slug('ginecologia-regenerativa-y-funcional'),
    featured: true,
    order: 2,
    summary: 'Bienestar y estética íntima con técnicas mínimamente invasivas.',
    forWhom:
      'Para mujeres que sienten sequedad, molestias o incomodidad en su intimidad, y para quienes quieren cuidar su bienestar íntimo.',
    patientQuotes: [
      'Me molesta y me da vergüenza decirlo. [validar]',
      'Siento que mi cuerpo cambió y no sé a quién preguntarle. [validar]',
    ],
    steps: [
      { _key: key(), title: 'Te escucho', text: 'Me contás qué sentís, sin vergüenza y sin apuro.' },
      { _key: key(), title: 'Evaluación', text: 'Hacemos el examen y vemos qué puede ayudarte.' },
      { _key: key(), title: 'Tu plan', text: 'Te explico las opciones, los tiempos y los cuidados.' },
      { _key: key(), title: 'Seguimiento', text: 'Te acompaño en cada etapa y ajustamos lo que haga falta.' },
    ],
    includes: ['Sequedad vaginal', 'Bienestar íntimo', 'Estética íntima', 'Técnicas mínimamente invasivas [detallar]'],
    faqs: [
      faqConsulta,
      { _key: key(), question: '¿Qué técnicas usás?', answer: '[respuesta a completar]' },
      { _key: key(), question: '¿Requiere reposo?', answer: '[respuesta a completar]' },
    ],
    whatsappMessage:
      'Hola, María Eugenia. Vengo de tu web y me gustaría consultar por ginecología regenerativa y funcional.',
    seo: seo(
      'Ginecología regenerativa y funcional · Dra. Moyano',
      'Bienestar y estética íntima con técnicas mínimamente invasivas en Tucumán. Evaluación previa en consulta.',
    ),
  },
  {
    _id: 'treatment.climaterio',
    _type: 'treatment',
    title: 'Climaterio integral',
    shortTitle: 'Climaterio',
    slug: slug('climaterio-integral'),
    featured: false,
    order: 3,
    summary:
      'Perimenopausia y menopausia: hormonas, sueño, ánimo y hábitos, con fitoterapia y adaptógenos cuando suman.',
    forWhom:
      'Para mujeres de 40 a 60 años que no se sienten ellas mismas: sofocos, insomnio, cansancio, cambios de ánimo, menos deseo o sequedad.',
    patientQuotes: ['Ya no me reconozco en el espejo.', 'Pensé que era normal y había que aguantar.'],
    steps: [
      { _key: key(), title: 'Te escucho', text: 'Me contás qué te pasa, cómo dormís, cómo estás.' },
      { _key: key(), title: 'Miramos todo', text: 'Tus hormonas, pero también tu sueño, tu ánimo y tus hábitos.' },
      {
        _key: key(),
        title: 'Armamos tu plan',
        text: 'Puede incluir terapia hormonal, fitoterapia, adaptógenos, suplementación y cambios de hábitos, según tu evaluación.',
      },
      { _key: key(), title: 'Te acompaño', text: 'Controles y ajustes, para que no transites esta etapa sola.' },
    ],
    includes: ['Terapia hormonal, según evaluación', 'Fitoterapia', 'Adaptógenos', 'Suplementación', 'Sueño y ánimo', 'Hábitos'],
    faqs: [
      faqConsulta,
      { _key: key(), question: '¿Cómo sé si estoy en la perimenopausia?', answer: '[respuesta a completar]' },
      { _key: key(), question: '¿La terapia hormonal es para todas?', answer: '[respuesta a completar]' },
    ],
    whatsappMessage: 'Hola, María Eugenia. Vengo de tu web y me gustaría consultar por climaterio.',
    seo: seo(
      'Climaterio integral: perimenopausia y menopausia · Dra. Moyano',
      'Acompañamiento en perimenopausia y menopausia en Tucumán: hormonas, sueño, ánimo, fitoterapia y adaptógenos, según tu evaluación.',
    ),
  },
  {
    _id: 'treatment.integral',
    _type: 'treatment',
    title: 'Ginecología integral',
    shortTitle: 'Ginecología integral',
    slug: slug('ginecologia-integral'),
    featured: false,
    order: 4,
    summary: 'Controles y consultas ginecológicas en edad fértil, con tiempo para escucharte.',
    forWhom:
      'Para mujeres que buscan una ginecóloga que las escuche: controles, dudas, ciclos menstruales y anticoncepción.',
    patientQuotes: ['Quiero una ginecóloga que me explique. [validar]', 'Estoy bien, pero quiero seguir así. [validar]'],
    steps: [
      { _key: key(), title: 'Consulta', text: 'Hablamos de tu historia y de lo que te preocupa.' },
      { _key: key(), title: 'Examen y estudios', text: 'Hacemos el control y pedimos los estudios que correspondan.' },
      { _key: key(), title: 'Plan y seguimiento', text: 'Te explico los resultados y vemos juntas los próximos pasos.' },
    ],
    includes: ['Control ginecológico', 'Estudios de control', 'Ciclos menstruales', 'Anticoncepción'],
    faqs: [
      faqConsulta,
      { _key: key(), question: '¿Cada cuánto me tengo que controlar?', answer: '[respuesta a completar]' },
      { _key: key(), question: '¿Qué estudios se hacen en el control?', answer: '[respuesta a completar]' },
    ],
    whatsappMessage: 'Hola, María Eugenia. Vengo de tu web y me gustaría pedir un turno para un control ginecológico.',
    seo: seo(
      'Ginecología integral en Tucumán · Dra. Moyano',
      'Controles y consultas ginecológicas en edad fértil, con tiempo para escucharte. San Miguel de Tucumán y Concepción.',
    ),
  },
];

/* ───────────────────────── Síntomas ───────────────────────── */

const symptom = (
  id: string,
  label: string,
  phrase: string,
  whatsappFragment: string,
  treatmentIds: string[],
  order: number,
): Doc => ({
  _id: `symptom.${id}`,
  _type: 'symptom',
  label,
  slug: slug(id),
  order,
  phrase,
  whatsappFragment,
  treatments: treatmentIds.map((t) => ref(`treatment.${t}`)),
});

const symptoms: Doc[] = [
  symptom('sin-energia', 'sin energía', 'Me levanto cansada, aunque haya dormido. [validar]', 'me siento sin energía', ['endovenoso', 'climaterio'], 1),
  symptom('sofocos', 'con sofocos', 'Me da un calor de golpe y quiero salir corriendo. [validar]', 'tengo sofocos', ['climaterio'], 2),
  symptom('no-duermo', 'no duermo bien', 'Me despierto a las 3 y no me vuelvo a dormir.', 'no duermo bien', ['climaterio', 'endovenoso'], 3),
  symptom('irritable', 'irritable', 'Salto por cualquier cosa y después me siento mal. [validar]', 'estoy irritable', ['climaterio'], 4),
  symptom('sin-deseo', 'sin deseo', 'Quiero a mi pareja, pero no tengo ganas. [validar]', 'siento menos deseo', ['climaterio', 'regenerativa'], 5),
  symptom('intimidad', 'incómoda en mi intimidad', 'Me molesta y me da vergüenza decirlo. [validar]', 'me siento incómoda en mi intimidad', ['regenerativa', 'climaterio'], 6),
  symptom('rendir-mas', 'con ganas de rendir más', 'Quiero volver a sentirme con pilas. [validar]', 'quiero rendir más', ['endovenoso'], 7),
  symptom('mi-control', 'bien, quiero mi control', 'Estoy bien, pero quiero seguir así. [validar]', 'estoy bien y quiero hacer mi control', ['integral'], 8),
];

/* ───────────────────────── Recorrido (estaciones e islas) ───────────────────────── */

const station = (d: Omit<Doc, '_type'> & { _id: string }): Doc => ({ _type: 'journeyStation', ...d });
const scene = (anchor: string, label: string, heading: string, text: string, ctaLabel?: string) => ({
  _key: key(), _type: 'scene', anchor, label, heading, text, ctaLabel,
});

const stations: Doc[] = [
  station({
    _id: 'station.inicio',
    title: 'Hola',
    path: '/',
    kind: 'station',
    order: 1,
    color: 'nube',
    position: { x: 11, y: 24 },
    eyebrow: 'Hola, soy',
    heading: 'María Eugenia',
    intro: 'Te ayudo a redescubrirte potenciando tus mecanismos internos.',
    question: '¿Cómo te sentís hoy?',
    questionHint: 'Podés elegir hasta 3.',
    options: symptoms.map((s) => ({ _key: key(), _type: 'option', symptom: refOne(s._id), goesTo: refOne('station.te-entiendo') })),
    ctaLabel: 'Así me siento →',
    ctaLabelEmpty: 'Prefiero recorrer sin elegir →',
    seo: settings.defaultSeo,
  }),
  station({
    _id: 'station.te-entiendo',
    title: 'Te entiendo',
    path: '/te-entiendo',
    kind: 'station',
    order: 2,
    color: 'papel',
    position: { x: 38, y: 20 },
    heading: 'Esto lo escucho todos los días en consulta',
    quotes: [
      'Ya no me reconozco en el espejo.',
      'Me despierto a las 3 y no me vuelvo a dormir.',
      'Pensé que era normal y había que aguantar.',
    ],
    closing: 'No sos vos. Y no tenés por qué aguantarlo.',
    ctaLabel: 'Ver por dónde empezar →',
    secondaryLink: { label: 'Leer sobre esto', path: '/blog' },
    seo: seo(
      'Te entiendo · Dra. María Eugenia Moyano',
      'Sofocos, insomnio, cansancio, cambios de ánimo. No sos vos y no tenés por qué aguantarlo.',
    ),
  }),
  station({
    _id: 'station.por-donde-empezar',
    title: 'Por dónde empezar',
    path: '/por-donde-empezar',
    kind: 'station',
    order: 3,
    color: 'agua',
    position: { x: 65, y: 25 },
    heading: 'Cuatro formas de acompañarte',
    headingPersonalized: 'Por lo que me contás, podríamos empezar hablando de',
    intro: 'También te puedo acompañar con',
    closing: 'Lo definimos juntas en la consulta, según tu evaluación.',
    ctaLabel: 'Ver cómo es la consulta →',
    seo: seo(
      'Por dónde empezar · Dra. María Eugenia Moyano',
      'Climaterio integral, abordaje endovenoso, ginecología regenerativa y ginecología integral. Lo definimos juntas en la consulta.',
    ),
  }),
  station({
    _id: 'station.como-trabajo',
    title: 'Cómo trabajo',
    path: '/como-trabajo',
    kind: 'station',
    order: 4,
    color: 'nube',
    position: { x: 68, y: 58 },
    heading: 'Cómo trabajo',
    scenes: [
      scene('te-escucho', 'Te escucho', 'Te escucho', 'Empezamos por tu historia: qué te pasa, cómo dormís, cómo estás. Sin apuro y sin juicio.', 'Miramos todo →'),
      scene('miramos-todo', 'Miramos todo', 'Miramos todo', 'Revisamos tus estudios y pedimos los que hagan falta. Tus hormonas, pero también tu sueño, tu ánimo y tu energía.', 'Armamos tu plan →'),
      scene('armamos-tu-plan', 'Armamos tu plan', 'Armamos tu plan', 'Un plan a tu medida, que puede combinar medicina convencional con fitoterapia, adaptógenos, suplementación o terapias endovenosas, según tu evaluación.', 'Te acompaño →'),
      scene('te-acompano', 'Te acompaño', 'Te acompaño', 'Hacemos seguimiento y ajustamos lo que haga falta. No transitás esto sola.'),
    ],
    ctaLabel: 'Conocer quién te acompaña →',
    secondaryLink: { label: 'Leer el abordaje integral', path: '/abordaje-integral' },
    seo: seo(
      'Cómo trabajo · Dra. María Eugenia Moyano',
      'Te escucho, miramos todo, armamos tu plan y te acompaño. Así es la consulta.',
    ),
  }),
  station({
    _id: 'station.sobre-mi',
    title: 'Sobre mí',
    path: '/sobre-mi',
    kind: 'station',
    order: 5,
    color: 'papel',
    position: { x: 30, y: 55 },
    heading: 'Así me reinventé',
    scenes: [
      scene('el-mar', 'El mar', 'Quería estudiar el mar', 'Me apasionaba el mar. Quería ser bióloga marina, pero la carrera quedaba lejos.', 'Un desvío →'),
      scene('un-desvio', 'Un desvío', 'Un desvío', 'Empecé veterinaria. Mientras preparaba alumnos para el ingreso a medicina, lo probé yo también. Y entré.', 'Me enamoré →'),
      scene('me-enamore', 'Me enamoré', 'Medicina nunca fue algo con lo que soñé, pero me enamoré de la obstetricia y la ginecología.', '', 'Lo que faltaba →'),
      scene('lo-que-faltaba', 'Lo que faltaba', 'Lo que faltaba', 'Con los años sentí que lo convencional me quedaba corto. Busqué otras medicinas que lo complementan. Esa búsqueda también fue un camino para redescubrirme.', 'Hoy →'),
      scene('hoy', 'Hoy', 'Hoy', 'Acompaño a mujeres en todas sus etapas, sobre todo en el climaterio.'),
    ],
    ctaLabel: 'Ver dónde atiendo →',
    seo: seo(
      'Sobre mí · Dra. María Eugenia Moyano, tocoginecóloga MP 9275',
      'Quería estudiar el mar y terminé enamorada de la ginecología. Mi historia y mi formación.',
    ),
  }),
  station({
    _id: 'station.donde-atiendo',
    title: 'Dónde atiendo',
    path: '/donde-atiendo',
    kind: 'station',
    order: 6,
    color: 'agua',
    position: { x: 13, y: 86 },
    heading: 'Dónde atiendo',
    scenes: [
      scene('consultorios', 'Consultorios', 'Dónde atiendo', '', 'Ver obras sociales →'),
      scene('obras-sociales', 'Obras sociales', 'Obras sociales', 'Atiendo todas las obras sociales colegiadas.'),
    ],
    ctaLabel: 'Escribirme para pedir turno →',
    seo: seo(
      'Dónde atiendo · Consultorios en Tucumán y Concepción',
      'GO Ginecología, Sur Salud y Centro Médico Palacio. Obras sociales colegiadas y OSPe Petroleros.',
    ),
  }),
  station({
    _id: 'station.contacto',
    title: 'Hablemos',
    path: '/contacto',
    kind: 'station',
    order: 7,
    color: 'profunda',
    position: { x: 52, y: 86 },
    heading: 'Hablemos',
    intro: 'Los turnos los coordina mi secretaria por WhatsApp.',
    scenes: [
      scene('whatsapp', 'WhatsApp', 'Hablemos', 'Los turnos los coordina mi secretaria por WhatsApp.', '¿Preferís escribirme acá? →'),
      scene('formulario', 'Formulario', 'Escribime acá', 'Dejame tus datos y te contactamos para coordinar.'),
    ],
    ctaLabel: 'Volver al mapa',
    secondaryLink: { label: 'Leer algo mientras tanto', path: '/blog' },
    seo: seo(
      'Hablemos · Pedí tu turno con la Dra. Moyano',
      'Escribime por WhatsApp o dejame tu consulta. Los turnos los coordina mi secretaria.',
    ),
  }),
  // Islas de profundidad (páginas con scroll)
  station({ _id: 'island.blog', title: 'Para leer', path: '/blog', kind: 'page', color: 'papel', position: { x: 52, y: 7 }, branchFrom: refOne('station.te-entiendo') }),
  station({ _id: 'island.tratamientos', title: 'Tratamientos', path: '/tratamientos', kind: 'page', color: 'papel', position: { x: 88, y: 13 }, branchFrom: refOne('station.por-donde-empezar') }),
  station({ _id: 'island.t-endovenoso', title: 'Endovenoso', path: '/tratamientos/abordaje-endovenoso', kind: 'page', color: 'nube', position: { x: 82, y: 33 }, branchFrom: refOne('island.tratamientos') }),
  station({ _id: 'island.t-regenerativa', title: 'Regenerativa', path: '/tratamientos/ginecologia-regenerativa-y-funcional', kind: 'page', color: 'nube', position: { x: 95, y: 28 }, branchFrom: refOne('island.tratamientos') }),
  station({ _id: 'island.t-climaterio', title: 'Climaterio', path: '/tratamientos/climaterio-integral', kind: 'page', color: 'agua', position: { x: 89, y: 41 }, branchFrom: refOne('island.tratamientos') }),
  station({ _id: 'island.t-integral', title: 'Gine integral', path: '/tratamientos/ginecologia-integral', kind: 'page', color: 'agua', position: { x: 96, y: 47 }, branchFrom: refOne('island.tratamientos') }),
  station({ _id: 'island.abordaje', title: 'Abordaje integral', path: '/abordaje-integral', kind: 'page', color: 'papel', position: { x: 88, y: 70 }, branchFrom: refOne('station.como-trabajo') }),
];

/* ───────────────────────── Consultorios, obras sociales, formación ───────────────────────── */

const locations: Doc[] = [
  {
    _id: 'location.go', _type: 'location', order: 1,
    name: 'GO Ginecología', address: 'Marcos Paz 285', city: 'San Miguel de Tucumán', province: 'Tucumán',
    schedule: '[completar días y horarios]',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Marcos+Paz+285+San+Miguel+de+Tucum%C3%A1n',
  },
  {
    _id: 'location.sur-salud', _type: 'location', order: 2,
    name: 'Sur Salud', address: '9 de Julio 706', city: 'San Miguel de Tucumán', province: 'Tucumán',
    schedule: '[completar días y horarios]',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=9+de+Julio+706+San+Miguel+de+Tucum%C3%A1n',
  },
  {
    _id: 'location.palacio', _type: 'location', order: 3,
    name: 'Centro Médico Palacio', address: '[dirección a confirmar]', city: 'Concepción', province: 'Tucumán',
    schedule: '[completar días y horarios]',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Centro+M%C3%A9dico+Palacio+Concepci%C3%B3n+Tucum%C3%A1n',
  },
];

const insurances: Doc[] = [
  { _id: 'insurance.colegiadas', _type: 'insurance', order: 1, name: 'Todas las obras sociales colegiadas', directProvider: false },
  { _id: 'insurance.ospe', _type: 'insurance', order: 2, name: 'OSPe Petroleros', directProvider: true },
];

const credentials: Doc[] = [
  { _id: 'credential.1', _type: 'credential', order: 1, title: 'Tocoginecóloga', institution: 'Instituto de Maternidad y Ginecología', year: '2019' },
  { _id: 'credential.2', _type: 'credential', order: 2, title: 'Diplomatura en Longevidad Saludable y Calidad de Vida', institution: 'UBA', year: '2024' },
  { _id: 'credential.3', _type: 'credential', order: 3, title: 'Médica de guardia en sala de partos', institution: 'Instituto de Maternidad', year: '' },
  { _id: 'credential.4', _type: 'credential', order: 4, title: '20.º Congreso Mundial sobre la Menopausia', institution: 'Río de Janeiro', year: '[confirmar año]' },
];

/* ───────────────────────── Páginas únicas ───────────────────────── */

const approachPage: Doc = {
  _id: 'approachPage',
  _type: 'approachPage',
  title: 'Abordaje integral',
  intro:
    'No elijo entre una medicina y otra. Sumo lo que te sirve a vos, con criterio y según tu evaluación, para potenciar tus mecanismos internos.',
  pillars: [
    { _key: key(), icon: 'lupa', title: 'Medicina convencional', text: 'Estudios, diagnóstico y tratamientos con evidencia. Es la base de todo.' },
    { _key: key(), icon: 'hoja', title: 'Fitoterapia', text: 'Plantas medicinales, en la forma y la dosis que te indique para tu caso.' },
    { _key: key(), icon: 'raiz', title: 'Adaptógenos', text: 'Sustancias de origen natural que pueden ayudar a tu cuerpo a responder mejor al estrés.' },
    { _key: key(), icon: 'escudo', title: 'Inmunomodulación', text: 'Acompañar a tu sistema inmune para que funcione en equilibrio.' },
    { _key: key(), icon: 'gota', title: 'Suplementación', text: 'Vitaminas y minerales cuando tus estudios muestran que hacen falta.' },
    { _key: key(), icon: 'suero', title: 'Terapias endovenosas', text: 'Sueroterapia y vitamina C endovenosa, siempre con indicación previa.' },
  ],
  body: pt(`
## Por qué integral
Cuando algo no anda bien, casi nunca es una sola cosa. El sueño afecta el ánimo, el estrés afecta las hormonas, las hormonas afectan el deseo. Por eso miro todo junto.

## Cómo lo aplico
Toda indicación surge de una consulta previa. Primero te escucho y revisamos tus estudios. Después vemos juntas qué combinación tiene sentido para vos, y la vamos ajustando con el tiempo.
`),
  seo: seo(
    'Abordaje integral · Medicina convencional y terapias complementarias',
    'Medicina convencional, fitoterapia, adaptógenos, inmunomodulación, suplementación y terapias endovenosas, según tu evaluación.',
  ),
};

const contactPage: Doc = {
  _id: 'contactPage',
  _type: 'contactPage',
  whatsappIntro: 'Así le va a llegar a mi secretaria. Podés cambiarlo antes de enviarlo.',
  whatsappButton: 'Abrir WhatsApp con este mensaje',
  formHeading: 'Escribime acá',
  formIntro: 'Dejame tus datos y te contactamos para coordinar.',
  formButton: 'Enviar mi consulta',
  consentLabel: 'Leí y acepto la política de privacidad. Mis datos se usan solo para responder mi consulta.',
  successTitle: 'Recibimos tu consulta',
  successText: 'Te vamos a escribir para coordinar. Si es urgente, escribinos por WhatsApp.',
};

const privacyPage: Doc = {
  _id: 'legal.privacidad',
  _type: 'legalPage',
  title: 'Política de privacidad',
  slug: slug('privacidad'),
  updated: '2026-12-02',
  body: pt(`
Esta política explica qué datos personales recibimos a través de este sitio, para qué los usamos y cómo podés ejercer tus derechos, según la Ley 25.326 de Protección de los Datos Personales.

## Responsable
[Nombre completo de la responsable, CUIT y domicilio a completar]. Contacto para temas de privacidad: [email a completar].

## Qué datos recibimos
- Por el formulario: tu nombre, un dato de contacto (WhatsApp o email) y el mensaje que escribas.
- Tu mensaje puede incluir información sobre tu salud. Es un dato sensible y lo tratamos con especial cuidado.
- No pedimos ni guardamos tu DNI, tus estudios ni tu historia clínica por este medio.

## Para qué los usamos
Solo para responder tu consulta y coordinar un turno. No los usamos para publicidad, no los vendemos y no los cedemos a terceros, salvo a los proveedores técnicos que hacen posible el envío del formulario por email, que actúan por nuestra cuenta.

## Lo que elegís en el recorrido
Lo que marcás en "¿Cómo te sentís hoy?" se guarda solo en tu navegador, mientras la pestaña está abierta, para personalizar el sitio y el mensaje de WhatsApp. No se envía a nuestros servidores ni a herramientas de medición.

## WhatsApp
Si nos escribís por WhatsApp, esa conversación se rige además por la política de privacidad de WhatsApp.

## Cookies y medición
Usamos medición básica de visitas sin datos de salud. El píxel de Meta solo se activa si lo aceptás en el aviso de cookies, y nunca recibe información sobre síntomas ni tratamientos. Podés cambiar tu elección en cualquier momento desde el enlace "Preferencias de cookies" al pie del sitio.

## Cuánto tiempo los guardamos
Mientras sea necesario para responder tu consulta y coordinar tu atención. [plazo a completar]

## Tus derechos
Podés pedir acceso, rectificación, actualización o supresión de tus datos escribiendo a [email a completar].

El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley N° 25.326.

La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.
`),
  seo: seo('Política de privacidad · Dra. María Eugenia Moyano', 'Cómo tratamos tus datos personales según la Ley 25.326.'),
};

/* ───────────────────────── Blog ───────────────────────── */

const categories: Doc[] = [
  { _id: 'category.climaterio', _type: 'category', title: 'Climaterio', slug: slug('climaterio') },
  { _id: 'category.hormonas', _type: 'category', title: 'Hormonas y hábitos', slug: slug('hormonas-y-habitos') },
  { _id: 'category.endovenoso', _type: 'category', title: 'Terapias endovenosas', slug: slug('terapias-endovenosas') },
];

const draftNote = '[Borrador para que la Dra. revise y complete antes de publicar.]';

const post = (
  id: string, title: string, excerpt: string, date: string, category: string, treatmentIds: string[], body: string,
): Doc => ({
  _id: `post.${id}`, _type: 'post', title, slug: slug(id), excerpt, publishedAt: date,
  category: refOne(`category.${category}`),
  treatments: treatmentIds.map((t) => ref(`treatment.${t}`)),
  body: pt(body + `\n\n${draftNote}`),
  seo: seo(`${title} · Dra. María Eugenia Moyano`, excerpt),
});

const posts: Doc[] = [
  post('estrogeno-transdermico-paso-a-paso', 'Estrógeno transdérmico, paso a paso',
    'Qué es, cómo se aplica y por qué siempre empieza con una consulta.', '2026-11-28', 'climaterio', ['climaterio'], `
El estrógeno transdérmico es una forma de terapia hormonal que se aplica sobre la piel, en gel o en parche. Se usa en algunas mujeres durante la perimenopausia y la menopausia, cuando la evaluación lo indica.

## Antes de empezar
Siempre arrancamos con una consulta. Revisamos tu historia, tus estudios y lo que sentís. No es un tratamiento para todas, y eso se define juntas.

## Cómo se aplica
[Paso a paso a completar por la Dra.: zona, horario, cantidad y cuidados.]

## Lo que tenés que saber
Si te indicaron estrógeno transdérmico y tenés dudas, anotalas y traelas a la próxima consulta. Ninguna pregunta está de más.`),
  post('senales-silenciosas-de-descontrol-hormonal', 'Señales silenciosas de descontrol hormonal',
    'Cansancio, sueño liviano, cambios de ánimo: a veces el cuerpo avisa bajito.', '2026-11-20', 'hormonas', ['climaterio', 'integral'], `
No todo cambio hormonal llega con un síntoma fuerte. A veces son detalles que se acumulan y que es fácil atribuir al estrés o a la edad.

## Algunas señales frecuentes
- Te despertás de madrugada y te cuesta volver a dormir.
- Te sentís cansada aunque hayas descansado.
- Tu ánimo cambia más rápido que antes.
- Tus ciclos cambiaron de ritmo o de intensidad.

## Qué hacer
Si te reconocés en varias, no tenés que aguantarlo. Consultá: lo vemos juntas, con estudios y con tiempo.`),
  post('sueroterapia-que-es-y-para-que-sirve', 'Sueroterapia: qué es y para qué sirve',
    'Una forma de aportar hidratación, vitaminas y minerales por vía endovenosa, con indicación médica.', '2026-11-12', 'endovenoso', ['endovenoso'], `
La sueroterapia es la administración de una solución por vía endovenosa. Según la indicación, puede aportar hidratación, vitaminas y minerales.

## ¿Para quién es?
Para algunas personas que, después de una evaluación, pueden beneficiarse de este apoyo. No reemplaza una alimentación saludable ni otros tratamientos.

## Cómo es una sesión
Te sentás cómoda en un sillón mientras pasa el suero. [Duración y frecuencia a completar por la Dra.]`),
  post('el-cortisol-y-el-estres', 'El cortisol y el estrés',
    'Qué es el cortisol, por qué importa y qué hábitos lo acompañan.', '2026-11-05', 'hormonas', ['climaterio', 'endovenoso'], `
El cortisol es una hormona que el cuerpo produce para responder al estrés. Es necesaria, pero cuando el estrés se vuelve constante, puede afectar el sueño, el ánimo y la energía.

## Lo que podés observar
Dormir mal, despertarte cansada, tener antojos o sentirte siempre "acelerada" pueden tener que ver con el estrés sostenido.

## Por dónde empezar
Hablarlo en consulta es el primer paso. [Recomendaciones a completar por la Dra.]`),
  post('habitos-que-afectan-tus-hormonas', 'Hábitos que afectan tus hormonas',
    'Sueño, comida, movimiento y descanso: lo cotidiano también cuenta.', '2026-10-29', 'hormonas', ['climaterio', 'integral'], `
Tus hormonas no viven aisladas de tu rutina. Lo que comés, cómo dormís y cuánto te movés también influye en cómo te sentís.

## Algunos hábitos que suman
- Dormir a horarios parecidos todos los días.
- Moverte de una forma que disfrutes.
- Darte pausas reales durante el día.

## Sin culpa
No se trata de hacer todo perfecto. Se trata de encontrar lo que te sirve a vos. Eso lo armamos juntas.`),
  post('vitamina-c-endovenosa', 'Vitamina C endovenosa',
    'Qué es y por qué siempre se indica después de una evaluación.', '2026-10-21', 'endovenoso', ['endovenoso'], `
La vitamina C endovenosa es una forma de administrar vitamina C directamente en la sangre. Se indica en algunos casos, después de una evaluación médica.

## Antes de indicarla
Revisamos tu historia y tus estudios. No es para todas las personas y la indicación es siempre individual.

## Cómo es
[Detalle de la sesión a completar por la Dra.]`),
];

/* ───────────────────────── Testimonios (vacío hasta tener consentimiento) ───────────────────────── */

const testimonials: Doc[] = [];

export const seedDocuments: Doc[] = [
  settings,
  ...treatments,
  ...symptoms,
  ...stations,
  ...locations,
  ...insurances,
  ...credentials,
  approachPage,
  contactPage,
  privacyPage,
  ...categories,
  ...posts,
  ...testimonials,
];
