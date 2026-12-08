/**
 * Arma el formulario de Google Forms "Contenido para tu página web" (Dra. María Eugenia Moyano).
 *
 * Cómo usarlo:
 *   1. Entrá a https://script.google.com con la cuenta de Google donde querés el formulario.
 *   2. "Nuevo proyecto", borrá lo que haya y pegá todo este archivo.
 *   3. Arriba elegí la función crearFormulario y tocá "Ejecutar". La primera vez Google pide permiso
 *      para crear formularios y hojas de cálculo en tu cuenta: aceptalo.
 *   4. En "Registro de ejecución" aparecen tres links: para editar el formulario, para enviárselo a
 *      la Dra. y la hoja de cálculo donde van a caer las respuestas.
 *
 * Cada vez que lo ejecutes crea un formulario nuevo (no pisa el anterior).
 * Las preguntas no son obligatorias: puede completar lo que tenga y volver más tarde a editar.
 */

function crearFormulario() {
  const form = FormApp.create('Contenido para tu página web');
  form
    .setDescription(
      'Hola, María Eugenia. Este formulario junta todo lo que necesitamos para terminar tu página.\n\n' +
        'Completá lo que tengas a mano: nada es obligatorio y podés volver a editar tus respuestas ' +
        'con el mismo link. Donde dice "Hoy dice…" es el texto que ya está cargado; si te gusta, dejá ' +
        'la respuesta vacía. Escribí como le hablarías a una paciente, de vos y con frases cortas.',
    )
    .setProgressBar(true)
    .setAllowResponseEdits(true)
    .setConfirmationMessage(
      '¡Gracias! Ya tenemos tus respuestas. Si te acordás de algo más, podés editar lo que mandaste con el mismo link.',
    );

  const texto = (titulo, ayuda) => form.addTextItem().setTitle(titulo).setHelpText(ayuda || '');
  const parrafo = (titulo, ayuda) => form.addParagraphTextItem().setTitle(titulo).setHelpText(ayuda || '');
  const opciones = (titulo, lista, ayuda) =>
    form.addMultipleChoiceItem().setTitle(titulo).setChoiceValues(lista).showOtherOption(true).setHelpText(ayuda || '');
  const seccion = (titulo, ayuda) => form.addPageBreakItem().setTitle(titulo).setHelpText(ayuda || '');

  /* ── 1. Tus datos ── */
  seccion('Tus datos', 'Lo que aparece en el encabezado, el pie de página y la sección de contacto.');
  texto('¿Cómo querés que aparezca tu nombre?', 'Hoy dice: Dra. María Eugenia Moyano · Tocoginecóloga · MP 9275.');
  texto('Años de experiencia', 'Hoy dice: 8 años.');
  texto('Email de contacto', 'Se muestra en la página y en la política de privacidad. Hoy falta.');
  texto('Número de WhatsApp para turnos', 'Hoy dice: +54 9 381 662-7980. ¿Lo atiende tu secretaria?');
  texto('Usuario de Instagram', 'Hoy dice: @dramoyanomariaeugenia');
  opciones('¿Hacés consultas virtuales?', ['Sí', 'No', 'Más adelante'], 'Si es "Sí", contanos abajo cómo funcionan.');
  parrafo('Si hacés consultas virtuales: ¿cómo son?', 'Por ejemplo: por qué plataforma, para qué casos, cómo se pide el turno.');
  texto('Tu mensaje central', 'Hoy dice: "Te ayudo a redescubrirte potenciando tus mecanismos internos."');

  /* ── 2. Consultorios ── */
  seccion('Dónde atendés', 'Completá cada consultorio. Si un dato no cambia, dejalo vacío.');
  const consultorios = [
    ['GO Ginecología', 'Marcos Paz 285, San Miguel de Tucumán'],
    ['Sur Salud', '9 de Julio 706, San Miguel de Tucumán'],
    ['Centro Médico Palacio', 'Concepción (falta la dirección)'],
  ];
  consultorios.forEach(([nombre, direccion]) => {
    form.addSectionHeaderItem().setTitle(nombre).setHelpText('Hoy dice: ' + direccion);
    texto(nombre + ': dirección', '¿Es correcta? Si no, escribí la dirección completa.');
    parrafo(nombre + ': días y horarios', 'Por ejemplo: "Martes y jueves de 9 a 13".');
    texto(nombre + ': teléfono del consultorio (si querés mostrarlo)');
    texto(nombre + ': link de Google Maps', 'Buscá el consultorio en Google Maps, tocá "Compartir" y pegá el link.');
  });
  parrafo('¿Atendés en algún otro lugar?', 'Nombre, dirección, días y horarios.');

  /* ── 3. Obras sociales ── */
  seccion('Obras sociales');
  opciones(
    'Hoy dice: "Todas las colegiadas. Prestadora directa de OSPe Petroleros." ¿Está bien?',
    ['Sí, está bien', 'Hay que cambiarlo'],
  );
  parrafo('Si hay que cambiarlo, ¿cómo debería decir?', 'Podés listar obras sociales y aclarar las que atendés de forma directa.');

  /* ── 4. Formación ── */
  seccion('Tu formación', 'Aparece en "Sobre mí".');
  form
    .addSectionHeaderItem()
    .setTitle('Hoy figura así')
    .setHelpText(
      '• Tocoginecóloga, Instituto de Maternidad y Ginecología (2019)\n' +
        '• Diplomatura en Longevidad Saludable y Calidad de Vida, UBA (2024)\n' +
        '• Médica de guardia en sala de partos, Instituto de Maternidad\n' +
        '• 20.º Congreso Mundial sobre la Menopausia, Río de Janeiro (falta el año)',
    );
  texto('¿En qué año fue el Congreso Mundial sobre la Menopausia?');
  parrafo('¿Querés agregar o corregir algo?', 'Cursos, diplomaturas, congresos, sociedades de las que sos parte. Con institución y año.');
  parrafo('Tu historia ("Así me reinventé")', '¿Querés cambiar o agregar algo a cómo contamos tu historia? Podés escribirlo con tus palabras.');

  /* ── 5. Tratamientos ── */
  const tratamientos = [
    {
      nombre: 'Abordaje endovenoso',
      resumen: 'Sueroterapia, boost endovenosos y vitamina C endovenosa, indicados según tu evaluación.',
      preguntas: ['¿Cuánto dura una sesión?', '¿Duele?', '¿Cada cuánto se hace?'],
    },
    {
      nombre: 'Ginecología regenerativa y funcional',
      resumen: 'Bienestar y estética íntima con técnicas mínimamente invasivas.',
      preguntas: ['¿Qué técnicas usás?', '¿Requiere reposo?'],
    },
    {
      nombre: 'Climaterio integral',
      resumen: 'Perimenopausia y menopausia: hormonas, sueño, ánimo, hábitos, fitoterapia y adaptógenos.',
      preguntas: ['¿Cómo sé si estoy en la perimenopausia?', '¿La terapia hormonal es para todas?'],
    },
    {
      nombre: 'Ginecología integral',
      resumen: 'Controles y consultas ginecológicas en edad fértil, con tiempo para escucharte.',
      preguntas: ['¿Cada cuánto me tengo que controlar?', '¿Qué estudios se hacen en el control?'],
    },
    {
      nombre: 'Adaptógenos',
      resumen: '(todavía sin texto)',
      preguntas: [],
    },
  ];
  tratamientos.forEach((t) => {
    seccion('Tratamiento: ' + t.nombre, 'Esta información arma la página del tratamiento.');
    parrafo(t.nombre + ': resumen en una o dos frases', 'Hoy dice: ' + t.resumen);
    parrafo(t.nombre + ': ¿para quién es?', 'Qué le pasa a la paciente que llega a este tratamiento, contado como ella lo diría.');
    parrafo(t.nombre + ': frases que te dicen las pacientes', 'Una por línea. Por ejemplo: "Estoy cansada todo el tiempo".');
    parrafo(t.nombre + ': ¿cómo es, paso a paso?', 'Desde la primera consulta hasta el seguimiento.');
    parrafo(t.nombre + ': ¿qué puede incluir?', 'Una cosa por línea.');
    t.preguntas.forEach((p) => parrafo(t.nombre + ': ' + p, 'Respuesta para la sección de preguntas frecuentes.'));
    parrafo(
      t.nombre + ': otras preguntas frecuentes',
      'Preguntas que te hacen seguido, con su respuesta. Por ejemplo: "¿Lo cubre la obra social? — …"',
    );
  });
  seccion('¿Algún tratamiento más?', 'Si querés sumar otro tratamiento, contanos lo básico y lo armamos.');
  texto('Nombre del tratamiento nuevo');
  parrafo('¿De qué se trata y para quién es?');
  parrafo('¿Cómo es, paso a paso? ¿Qué preguntas te hacen?');
  parrafo('¿Hay algún tratamiento que quieras sacar o mostrar primero?');

  /* ── 6. Te entiendo ── */
  seccion('"Te entiendo"', 'Las frases que escuchás en consulta. Aparecen como mensajes en la página.');
  parrafo(
    'Frases de pacientes',
    'Una por línea. Hoy hay, por ejemplo: "Ya no me reconozco en el espejo", "Me despierto a las 3 y no me vuelvo a dormir", "Pensé que era normal y había que aguantar".',
  );

  /* ── 7. Notas del blog ── */
  seccion('Notas del blog ("Para leer")', 'A algunas notas les faltan datos que solo vos podés dar.');
  parrafo('Estrógeno transdérmico, paso a paso', 'Falta el paso a paso: en qué zona se aplica, a qué hora, cuánta cantidad y qué cuidados tener.');
  parrafo('Sueroterapia: qué es y para qué sirve', 'Falta la duración de cada sesión y cada cuánto se hace.');
  parrafo('El cortisol y el estrés', 'Faltan tus recomendaciones.');
  parrafo('Vitamina C endovenosa', 'Falta el detalle de cómo es la sesión.');
  parrafo('¿Sobre qué otros temas te gustaría escribir?', 'Ideas para notas nuevas. Pueden salir de lo que más te preguntan en consulta o en Instagram.');

  /* ── 8. Testimonios ── */
  seccion(
    'Testimonios',
    'Solo publicamos testimonios con el consentimiento por escrito de la paciente. Se muestran con iniciales, nunca con el nombre completo.',
  );
  opciones('¿Tenés testimonios para publicar?', ['Sí', 'Todavía no']);
  parrafo('Testimonios', 'Para cada uno: iniciales, tratamiento, el texto y la fecha en que te dio su consentimiento por escrito.');

  /* ── 9. Fotos ── */
  seccion(
    'Fotos',
    'Las fotos no se suben acá: mandalas por Google Drive o WhatsApp en la mejor calidad posible (sin comprimir).',
  );
  form
    .addCheckboxItem()
    .setTitle('¿Cuáles ya tenés?')
    .setChoiceValues([
      'Retrato mirando a cámara (para el inicio, vertical)',
      'Fotos tuyas recortadas sin fondo, como en tus placas de Instagram',
      'En el consultorio, conversando o sonriendo',
      'El consultorio y el sillón de sueroterapia (sin agujas en primer plano)',
      'Plantas, agua o mar que quieras usar',
    ])
    .showOtherOption(true);
  texto('Link a la carpeta de Google Drive con las fotos', 'Compartila con "cualquier persona con el link".');

  /* ── 10. Privacidad ── */
  seccion(
    'Datos para la política de privacidad',
    'La ley pide que la página diga quién es responsable de los datos que dejan las pacientes en el formulario de contacto.',
  );
  texto('Nombre completo de la responsable');
  texto('CUIT');
  texto('Domicilio');
  texto('Email para consultas de privacidad', 'Puede ser el mismo email de contacto.');
  texto('¿Cuánto tiempo guardás los mensajes del formulario de contacto?', 'Por ejemplo: "6 meses" o "mientras dure la atención".');

  /* ── 11. Cierre ── */
  seccion('Para terminar');
  parrafo('¿Algo más que quieras contarnos o cambiar de la página?');

  // Hoja de cálculo donde caen las respuestas
  const hoja = SpreadsheetApp.create('Respuestas: Contenido para tu página web');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, hoja.getId());

  Logger.log('Para editar el formulario: ' + form.getEditUrl());
  Logger.log('Para mandarle a la Dra.:   ' + form.getPublishedUrl());
  Logger.log('Respuestas:                ' + hoja.getUrl());
}
