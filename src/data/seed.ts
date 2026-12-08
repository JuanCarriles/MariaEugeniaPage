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

/** Texto simple → Portable Text. Párrafos separados por línea en blanco; "## " = subtítulo (una línea);
    "- " = viñeta. El texto que sigue a un subtítulo en la línea de abajo es un párrafo aparte. */
export function pt(src: string) {
  const blocks: unknown[] = [];
  const block = (style: string, text: string, list = false) =>
    blocks.push({
      _type: 'block', _key: key(), style, markDefs: [],
      ...(list ? { listItem: 'bullet', level: 1 } : {}),
      children: [{ _type: 'span', _key: key(), text, marks: [] }],
    });
  for (const chunk of src.trim().split(/\n\s*\n/)) {
    let para: string[] = [];
    const flush = () => {
      if (para.length) block('normal', para.join(' '));
      para = [];
    };
    for (const line of chunk.trim().split('\n').map((l) => l.trim())) {
      if (/^#{2,3} /.test(line)) {
        flush();
        block(line.startsWith('### ') ? 'h3' : 'h2', line.replace(/^#{2,3} /, ''));
      } else if (line.startsWith('- ')) {
        flush();
        block('normal', line.slice(2), true);
      } else para.push(line);
    }
    flush();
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
  profession: 'Ginecología integral',
  specialty: 'Ginecología integral y climaterio',
  license: 'MP 9275',
  yearsOfExperience: 8,
  whatsappNumber: '5493816627980',
  whatsappDisplay: '+54 9 381 662-7980',
  instagram: 'dramoyanomariaeugenia',
  email: 'dramoyanomariaeugenia@gmail.com',
  coreMessage: 'Te ayudo a redescubrirte potenciando tus mecanismos internos.',
  disclaimer: 'La información de este sitio no reemplaza una consulta médica.',
  whatsappDefault: 'Hola, María Eugenia. Vengo de tu web y me gustaría pedir un turno.',
  whatsappTemplate:
    'Hola, María Eugenia. Vengo de tu web. Últimamente {sintomas}. Me gustaría pedir un turno para hablar de {tratamiento}.',
  virtualConsultation:
    'los lunes por la mañana, por Google Meet. Emilia, mi secretaria, coordina el turno y, una vez abonada la consulta, te envía el link.',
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
    summary:
      'Sueroterapia: un tratamiento para cada necesidad. Para mejorar síntomas de la menopausia, dolor, sueño, energía y rendimiento deportivo, entre otros.',
    forWhom:
      'Para vos si estás cansada de tomar suplementos por boca, si tenés alguna molestia gástrica o si necesitás una respuesta más rápida. También si buscás mejorar tu rendimiento físico para una situación particular.',
    patientQuotes: [
      'No tengo energía más que para levantarme de la cama.',
      'Duermo mal, me despierto a las 3 de la mañana.',
      'Siento que entreno y no puedo mejorar mi rendimiento.',
    ],
    steps: [
      { _key: key(), title: 'Consulta', text: 'Evaluamos tu historia clínica y tus síntomas, y definimos la estrategia.' },
      {
        _key: key(),
        title: 'Laboratorio',
        text: 'Te pido un laboratorio sencillo, con función hepática y renal. Te explico todo y te envío las indicaciones para el día del turno.',
      },
      {
        _key: key(),
        title: 'Llegás al consultorio',
        text: 'Te recibe una enfermera, te sentás en el sillón y firmás el consentimiento informado. Te toma los signos vitales y prepara el tratamiento en el momento, como lo indiqué.',
      },
      {
        _key: key(),
        title: 'La sesión',
        text: 'Se coloca la vía y empieza el suero. La enfermera está con vos todo el tiempo. Te ofrecemos un té con frutos secos o fruta, según el tratamiento.',
      },
      { _key: key(), title: 'Al terminar', text: 'Volvemos a controlar tus signos vitales, se retira la vía y te vas a tu casa.' },
    ],
    includes: ['Sueroterapia', 'Boost endovenosos', 'Vitamina C endovenosa'],
    faqs: [
      faqConsulta,
      {
        _key: key(),
        question: '¿Cuánto dura una sesión?',
        answer: 'Como mínimo una hora y media. Depende de lo que se coloque: algunos activos necesitan más tiempo de infusión.',
      },
      { _key: key(), question: '¿Duele?', answer: 'Puede ser un poco molesto cuando se coloca la vía.' },
      {
        _key: key(),
        question: '¿Cada cuánto se hace?',
        answer: 'En líneas generales, una vez por mes durante 4 meses. Según el esquema, también puede ser cada 15 o 21 días.',
      },
      {
        _key: key(),
        question: '¿Lo cubre la obra social?',
        answer: 'No. Son tratamientos de medicina funcional y las obras sociales no los cubren.',
      },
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
    summary: 'Salud íntima, confort y armonía, con técnicas mínimamente invasivas.',
    forWhom:
      'Para vos si sentís cambios en tu zona íntima: por el paso del tiempo, después de un embarazo o en la menopausia. Si tenés una molestia que querés mejorar, como sequedad vaginal o pérdidas de orina; si te mirás al espejo y sentís que no es lo mismo; o si querés hacer un tratamiento preventivo y sentirte más cómoda, segura y plena con tu cuerpo.',
    patientQuotes: [
      'Siento sequedad todo el tiempo: me pica, me arde, me molesta.',
      'El disfrute sexual no es el mismo: me duele o me molesta.',
      'Siento menos sensibilidad.',
      'Cuando me río fuerte, estornudo o voy al gimnasio, se me escapa el pis.',
      'Siento que cambió el color de la piel y me gustaría mejorarlo.',
      'Siento todo más sensible y delgado, y me gustaría que esté mejor.',
    ],
    steps: [
      { _key: key(), title: 'Te escucho', text: 'Me contás qué sentís, sin vergüenza y sin apuro. Hacemos tu historia clínica.' },
      { _key: key(), title: 'Control ginecológico', text: 'Hacemos el control y evaluamos cuál es el problema.' },
      { _key: key(), title: 'Tu plan', text: 'Te explico los tratamientos posibles, los tiempos y los cuidados.' },
      { _key: key(), title: 'Seguimiento', text: 'Te acompaño en cada etapa y ajustamos lo que haga falta.' },
    ],
    includes: [
      'Tratamiento del síndrome urogenital de la menopausia',
      'Tratamiento de la sequedad vaginal por anticonceptivos o lactancia',
      'Armonización de labios y vulva con rellenos',
      'Despigmentación de la vulva',
    ],
    faqs: [
      faqConsulta,
      {
        _key: key(),
        question: '¿Qué técnicas usás?',
        answer: 'Plasma rico en plaquetas, ácido hialurónico, dermapen y despigmentación química.',
      },
      { _key: key(), question: '¿Duele?', answer: 'No. Siempre usamos crema anestésica 15 minutos antes. Puede molestar un poco, pero no es doloroso.' },
      { _key: key(), question: '¿Requiere reposo?', answer: 'No hace falta reposo absoluto. Solo 48 horas sin relaciones sexuales.' },
      {
        _key: key(),
        question: '¿El plasma puede darme alergia?',
        answer: 'No. El plasma es autólogo, es decir, se obtiene de tu propia sangre, así que no genera reacciones alérgicas.',
      },
      { _key: key(), question: '¿Lo cubre la obra social?', answer: 'No, porque es un tratamiento estético.' },
    ],
    whatsappMessage:
      'Hola, María Eugenia. Vengo de tu web y me gustaría consultar por ginecología regenerativa y funcional.',
    seo: seo(
      'Ginecología regenerativa y funcional · Dra. Moyano',
      'Salud íntima, confort y armonía con técnicas mínimamente invasivas en Tucumán. Evaluación previa en consulta.',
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
      'Desde los 35 años. Sincronizá tus biorritmos —sueño, estrés, alimentación y ejercicio— con inmunomodulación, terapia hormonal, fitoterapia y adaptógenos.',
    forWhom:
      'Para vos si sentís que se acerca la menopausia y querés prevenir y llegar de la mejor manera. O si ya no podés dormir, tenés sofocos todo el tiempo, cansancio extremo, niebla mental, el deseo en cero o subiste de peso sin cambiar tu alimentación. Si te mirás al espejo y no te reconocés.',
    patientQuotes: [
      'Tengo cansancio extremo.',
      'Me olvido las cosas. No soy tan ágil mentalmente.',
      'Estoy más triste o irritable.',
      'Tengo más ansiedad, no tengo paciencia.',
      'Tengo sequedad vaginal o infecciones urinarias a repetición.',
      'Mi libido está en cero.',
      'No aguanto los sofocos, me levanto a la noche transpirada.',
      'No puedo dormir bien: me despierto tres veces por noche o no me puedo dormir.',
      'Me duele el cuerpo, las articulaciones.',
    ],
    steps: [
      { _key: key(), title: 'Te escucho', text: 'Hacemos una historia clínica detallada: cómo dormís, cómo estás, qué sentís.' },
      {
        _key: key(),
        title: 'Control y estudios',
        text: 'Hacemos el control ginecológico, el examen físico y pedimos algunos estudios específicos.',
      },
      { _key: key(), title: 'Tu tratamiento', text: 'Con todo eso, te indico el tratamiento que necesitás.' },
      {
        _key: key(),
        title: 'Te acompaño',
        text: 'Lo reevaluamos al mes. Cuando el tratamiento está ajustado, los controles son cada 3 o 6 meses.',
      },
    ],
    includes: [
      'Historia clínica detallada',
      'Control ginecológico y examen físico',
      'Terapia hormonal, según evaluación',
      'Inmunomodulación',
      'Fitoterapia',
      'Adaptógenos',
      'Sueño, estrés, alimentación y ejercicio',
    ],
    faqs: [
      faqConsulta,
      {
        _key: key(),
        question: '¿Cómo sé si estoy en la perimenopausia?',
        answer:
          'A partir de los 35 años empiezan las fluctuaciones hormonales: desde ese momento las mujeres ya estamos en el climaterio. La menopausia es la falta de menstruación durante un año, y la perimenopausia es el tiempo previo.',
      },
      {
        _key: key(),
        question: '¿La terapia hormonal es para todas?',
        answer:
          'Es un gran sí para casi todas las mujeres. Hay algunas contraindicaciones específicas, por eso siempre la tiene que indicar un especialista.',
      },
      { _key: key(), question: '¿Lo cubre la obra social?', answer: 'Sí, la consulta de climaterio la cubre la obra social.' },
      {
        _key: key(),
        question: '¿Cada cuánto son los controles?',
        answer: 'El primero, al mes. Una vez que ajustamos el tratamiento, cada 3 o 6 meses.',
      },
      {
        _key: key(),
        question: '¿Cuánto tarda en hacer efecto?',
        answer:
          'Puede demorar en actuar, pero mientras tanto buscamos alternativas para aliviar lo más urgente. Ningún tratamiento es mágico: tu compromiso también es parte.',
      },
    ],
    whatsappMessage: 'Hola, María Eugenia. Vengo de tu web y me gustaría consultar por climaterio.',
    seo: seo(
      'Climaterio integral: perimenopausia y menopausia · Dra. Moyano',
      'Acompañamiento en perimenopausia y menopausia en Tucumán: terapia hormonal, inmunomodulación, fitoterapia y adaptógenos, según tu evaluación.',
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
      'Para vos si venís a tu control anual, si querés sentirte mejor con suplementación o aprender a gestionar el estrés, o si estás pensando en buscar un embarazo y querés llegar en las mejores condiciones.',
    patientQuotes: [
      'Vengo por mi control anual.',
      'Quiero estar mejor: ¿qué opciones tengo de suplementación?',
      'Tengo dolores menstruales o el ciclo alterado: ¿puedo solucionarlo sin anticonceptivos?',
    ],
    steps: [
      {
        _key: key(),
        title: 'Historia clínica',
        text: 'Hacemos una historia clínica detallada: tus hábitos, la calidad de tu sueño, tu alimentación y tu actividad física.',
      },
      {
        _key: key(),
        title: 'Examen y estudios',
        text: 'Hacemos el examen físico y pedimos los estudios que correspondan a tu edad y tus necesidades, o realizamos las prácticas que hagan falta.',
      },
      {
        _key: key(),
        title: 'Tu tratamiento',
        text: 'Con los estudios en mano, te indico el tratamiento, reforzando siempre los hábitos saludables.',
      },
    ],
    includes: [
      'Historia clínica detallada',
      'Estudios ginecológicos según tu edad y tus necesidades',
      'Prácticas, cuando corresponde',
      'Tratamiento y hábitos saludables',
    ],
    faqs: [
      faqConsulta,
      {
        _key: key(),
        question: '¿Cada cuánto me tengo que controlar?',
        answer: 'Los controles ginecológicos son anuales, salvo algunas excepciones.',
      },
      {
        _key: key(),
        question: '¿Qué estudios se hacen en el control?',
        answer:
          'Según tu edad y tus necesidades: ecografía ginecológica, ecografía mamaria, mamografía (una a partir de los 35 años y, si está normal, una por año desde los 40), laboratorio con perfil metabólico y, en algunos casos, hormonal, y PAP y colposcopia a partir del inicio de las relaciones sexuales.',
      },
      {
        _key: key(),
        question: '¿Puedo tratar los dolores menstruales sin anticonceptivos?',
        answer: 'Sí. Para eso sirve, por ejemplo, la inmunomodulación. Lo vemos juntas en consulta.',
      },
      { _key: key(), question: '¿Lo cubre la obra social?', answer: 'Sí, lo cubre la obra social.' },
    ],
    whatsappMessage: 'Hola, María Eugenia. Vengo de tu web y me gustaría pedir un turno para un control ginecológico.',
    seo: seo(
      'Ginecología integral en Tucumán · Dra. Moyano',
      'Controles y consultas ginecológicas en edad fértil, con tiempo para escucharte. San Miguel de Tucumán y Concepción.',
    ),
  },
  {
    // Se creó desde el Studio: conserva el ID que le dio Sanity.
    _id: '939d124c-9760-4f2b-8f42-ddf44bc9239d',
    _type: 'treatment',
    title: 'Adaptógenos',
    shortTitle: 'Adaptógenos',
    slug: slug('adaptogenos'),
    featured: false,
    order: 5,
    summary: 'Sustancias de origen natural que ayudan a tu cuerpo a modular su respuesta al estrés.',
    forWhom:
      'Para vos si no podés dormir, estás cansada, muy estresada o ansiosa, o atravesás un duelo emocional. Por lo general no se indican solos: complementan otros tratamientos.',
    patientQuotes: [
      'Estoy muy ansiosa.',
      'No puedo dormir.',
      'Estoy muy estresada.',
      'Tengo un mes con mucha exigencia física o mental.',
    ],
    steps: [
      {
        _key: key(),
        title: 'Consulta',
        text: 'Como en toda consulta: hacemos tu historia clínica y pedimos estudios complementarios.',
      },
      {
        _key: key(),
        title: 'Tu indicación',
        text: 'Según lo que necesites, te indico los adaptógenos: en tintura madre (gotas), cápsulas o polvos.',
      },
    ],
    includes: [
      'Manejo de los síntomas del climaterio',
      'Manejo del sueño',
      'Mejor rendimiento mental y físico',
      'Modulación de la microbiota intestinal',
      'Más energía',
    ],
    faqs: [
      faqConsulta,
      { _key: key(), question: '¿Lo cubre la obra social?', answer: 'No, ninguna obra social cubre los adaptógenos.' },
      {
        _key: key(),
        question: '¿Dónde se compran?',
        answer: 'Solo en farmacias magistrales. No se consiguen en farmacias convencionales.',
      },
    ],
    whatsappMessage: 'Hola, María Eugenia. Vengo de tu web y me gustaría consultar por adaptógenos.',
    seo: seo(
      'Adaptógenos · Dra. Moyano',
      'Sustancias de origen natural que ayudan a tu cuerpo a modular su respuesta al estrés. Indicación en consulta, en Tucumán.',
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
    ctaLabelEmpty: 'Recorrer sin elegir →',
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
      'Tengo dolor menstrual y no quiero usar anticonceptivos.',
      'Me orino cuando entreno o estornudo.',
      'De repente empiezo con calores y transpiración.',
      'Estoy más irritable o ansiosa.',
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
      scene('el-mar', 'El mar', 'Mi pasión siempre fue el mar', 'Por distintos motivos, ese plan quedó en pausa. Y la vida me llevó por otro camino.', 'Otro camino →'),
      scene('otro-camino', 'Otro camino', 'La ginecología me robó el corazón', 'En la medicina encontré la obstetricia y la ginecología. Y ahí me quedé.', 'Lo que faltaba →'),
      scene('lo-que-faltaba', 'Lo que faltaba', 'Lo que faltaba', 'Con el tiempo sentí que la medicina convencional me quedaba corta. Y coincidió con el momento en que volví a conectar con el mar, desde otro lugar.', 'Una pregunta →'),
      scene('una-pregunta', 'Una pregunta', '¿Cómo puedo ayudarlas?', 'Esta búsqueda de siempre más empezó con esa pregunta: qué es lo que no estoy viendo, qué no estoy entendiendo. Así llegué a otras medicinas que complementan.', 'Hoy →'),
      scene('hoy', 'Hoy', 'Hoy soy la mujer que siempre soñé ser', 'Y en parte es gracias a todas las historias que me atravesaron. Acompaño a mujeres en todas sus etapas, sobre todo en el climaterio.'),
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
  // Las islitas de cada tratamiento se arman solas (src/lib/content.ts), una por tratamiento.
  station({ _id: 'island.tratamientos', title: 'Tratamientos', path: '/tratamientos', kind: 'page', color: 'papel', position: { x: 88, y: 13 }, branchFrom: refOne('station.por-donde-empezar') }),
  station({ _id: 'island.abordaje', title: 'Abordaje integral', path: '/abordaje-integral', kind: 'page', color: 'papel', position: { x: 88, y: 70 }, branchFrom: refOne('station.como-trabajo') }),
];

/* ───────────────────────── Consultorios, obras sociales, formación ───────────────────────── */

const locations: Doc[] = [
  {
    _id: 'location.go', _type: 'location', order: 1,
    name: 'GO Ginecología', address: 'Marcos Paz 285', city: 'San Miguel de Tucumán', province: 'Tucumán',
    schedule: 'Martes de 12:30 a 16:30 y jueves de 8 a 12', phone: '381 524-4392',
    mapUrl:
      'https://www.google.com/maps/place/GO+-+Ginecolog%C3%ADa+-+Obstetricia+-+Oncolog%C3%ADa-+Reumatolog%C3%ADa/@-26.821988,-65.201778,17z/data=!3m1!4b1!4m6!3m5!1s0x94225c1620e85555:0xe173aadc5401d047!8m2!3d-26.8219928!4d-65.1992031!16s%2Fg%2F11vz4bnkjf',
  },
  {
    _id: 'location.sur-salud', _type: 'location', order: 2,
    name: 'Sur Salud', address: '9 de Julio 706', city: 'San Miguel de Tucumán', province: 'Tucumán',
    schedule: 'Miércoles de 16 a 20 y jueves de 16 a 19:30', phone: '381 218-4221',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=9+de+Julio+706+San+Miguel+de+Tucum%C3%A1n',
  },
  {
    _id: 'location.palacio', _type: 'location', order: 3,
    name: 'Centro Médico Palacio', address: '24 de Septiembre 2070', city: 'Concepción', province: 'Tucumán',
    phone: '3865 42-5356',
    mapUrl:
      'https://www.google.com/maps/place/Centro+Medico+Palacio/@-27.3434729,-65.6019366,17z/data=!3m1!4b1!4m6!3m5!1s0x9423cf98a1b31a93:0x287d7565a1035313!8m2!3d-27.3434777!4d-65.5993617!16s%2Fg%2F11j93591v2',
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
  { _id: 'credential.ayurveda', _type: 'credential', order: 4, title: 'Formación en medicina ayurveda', institution: '', year: '2025' },
  { _id: 'credential.colposcopia', _type: 'credential', order: 5, title: 'Diplomado internacional en colposcopia, vulva y HPV', institution: '', year: '2025' },
  { _id: 'credential.adaptogenos', _type: 'credential', order: 6, title: 'Formación en adaptógenos', institution: '', year: '2026' },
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
María Eugenia Moyano, CUIT 27-33043085-6, con domicilio en Aconcagua 101, Concepción, Tucumán. Contacto para temas de privacidad: dramoyanomariaeugenia@gmail.com.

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
Solo mientras sea necesario para responder tu consulta y coordinar tu atención.

## Tus derechos
Podés pedir acceso, rectificación, actualización o supresión de tus datos escribiendo a dramoyanomariaeugenia@gmail.com.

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

/** `draft`: la nota todavía no la revisó la Dra. (lleva el aviso de borrador al final). */
const post = (
  id: string, title: string, excerpt: string, date: string, category: string, treatmentIds: string[], body: string,
  draft = true,
): Doc => ({
  _id: `post.${id}`, _type: 'post', title, slug: slug(id), excerpt, publishedAt: date,
  category: refOne(`category.${category}`),
  treatments: treatmentIds.map((t) => ref(`treatment.${t}`)),
  body: pt(draft ? body + `\n\n${draftNote}` : body),
  seo: seo(`${title} · Dra. María Eugenia Moyano`, excerpt),
});

const posts: Doc[] = [
  post('estrogeno-transdermico-paso-a-paso', 'Estrógeno transdérmico, paso a paso',
    'Qué es, cómo se aplica y por qué siempre empieza con una consulta.', '2026-11-28', 'climaterio', ['climaterio'], `
El estrógeno transdérmico es una forma de terapia hormonal que se aplica sobre la piel, en gel o en parche. Se usa en algunas mujeres durante la perimenopausia y la menopausia, cuando la evaluación lo indica.

## Antes de empezar
Siempre arrancamos con una consulta. Revisamos tu historia, tus estudios y lo que sentís. No es un tratamiento para todas, y eso se define juntas.

## Cómo se aplica
- Una vez al día, por la mañana.
- Generalmente en el antebrazo.
- Nunca en zonas que dependen de los estrógenos, como las mamas.
- La cantidad depende de la dosis que te indique tu especialista.
- Esperás unos segundos a que se seque y seguís con tu día normal.

## Lo que tenés que saber
Si te indicaron estrógeno transdérmico y tenés dudas, anotalas y traelas a la próxima consulta. Ninguna pregunta está de más.`, false),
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
Te sentás cómoda en un sillón mientras pasa el suero. Dura como mínimo una hora y media: depende de los activos que se coloquen, porque algunos necesitan más tiempo de infusión.

## Cada cuánto se hace
Según el plan de tratamiento, puede ser semanal, cada 15 o 21 días, o mensual. Todo depende de por qué se hace y de qué estamos buscando.`, false),
  post('el-cortisol-y-el-estres', 'El cortisol y el estrés',
    'Qué es el cortisol, por qué importa y qué hábitos lo acompañan.', '2026-11-05', 'hormonas', ['climaterio', 'endovenoso'], `
Lo primero que hay que entender es que el estrés no es una falla del organismo: es una respuesta evolutiva de supervivencia. Y el cortisol es su mensajero químico. El problema aparece cuando ese sistema de emergencia queda encendido todo el tiempo.

## Fase aguda
Ante un desafío, el cuerpo libera noradrenalina y cortisol. Sube la glucosa disponible para darles energía inmediata a los músculos y al cerebro, y otras funciones se ponen en pausa. Cuando el episodio pasa, todo vuelve a la normalidad.

## Fase crónica
Cuando las exigencias de todos los días no ceden, el sistema sigue activo. El cuerpo entiende que el peligro no terminó y mantiene el cortisol alto: vivís en un estado de alerta constante.

## Lo que podés notar
- Acumulación de grasa abdominal.
- Insomnio y despertares nocturnos.
- Irritabilidad.
- Agotamiento mental.
- Alteraciones menstruales.

## Estrategias
- Pausas para autorregularte.
- Exposición a la luz del sol.
- Un abordaje antiinflamatorio.
- Descanso y recuperación activa.

Hablarlo en consulta es el primer paso.`, false),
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

## Por qué endovenosa
Por vía endovenosa, la vitamina C alcanza concentraciones en sangre hasta 50 veces mayores que por vía oral, porque no depende de la absorción intestinal, que tiene un límite. Así, el nutriente llega de manera directa, rápida y 100 % biodisponible a cada célula del organismo.

## Principales beneficios
- Acción antioxidante y celular: neutraliza el exceso de radicales libres, reduce el estrés oxidativo y protege a las células del envejecimiento prematuro.
- Soporte inmunológico: fortalece las defensas naturales y optimiza la respuesta frente a infecciones, cuadros inflamatorios y convalecencias.
- Colágeno y vitalidad de los tejidos: es esencial para que el cuerpo produzca colágeno, y favorece la firmeza de la piel, la cicatrización y la salud vascular.
- Energía y recuperación: ayuda a disminuir la fatiga crónica, mejora la función mitocondrial y acompaña momentos de alta demanda física o de estrés sostenido.

## Antes de indicarla
Revisamos tu historia y tus estudios. No es para todas las personas: cada infusión se indica de forma personalizada después de una valoración médica, con protocolos seguros, dosis precisas y supervisión profesional en todo momento.`, false),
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
