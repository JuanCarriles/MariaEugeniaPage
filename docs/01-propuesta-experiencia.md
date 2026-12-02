# Etapa 1 · Propuesta de experiencia

**Proyecto:** sitio de marca personal de la Dra. María Eugenia Moyano (MP 9275)
**Estado:** para aprobar antes de pasar a la etapa 2 (sistema visual)

---

## 1. La idea en una frase

**Una laguna con islas unidas por un hilo.** El sitio es un lienzo donde cada estación es una isla. Un hilo dibujado a mano, en verde laguna, las une en orden. La cámara viaja siguiendo ese hilo, como en Prezi, y el hilo se va dibujando a medida que avanzás. Al final del recorrido, el hilo termina en la firma de María Eugenia.

**Por qué esta metáfora y no otra:**
- **El agua es parte de su historia** (quería ser bióloga marina) y está en su paleta: *verde laguna* y *agua*.
- **El hilo es lo que ella hace:** acompañar y llevarte de la mano. "Te va llevando" deja de ser un pedido de navegación y pasa a ser la forma del sitio.
- **Las islas son las burbujas y stickers de su Instagram**, con forma redondeada y sin bordes duros.

**La firma del sitio** (lo que se va a recordar): el hilo. En el mapa muestra el camino que ya recorriste (trazo lleno) y lo que falta (punteado). Todo el resto del diseño queda quieto y prolijo para que el hilo se luzca.

---

## 2. Mapa del lienzo

Tres filas en forma de "S", para que el mapa entre bien tanto en una pantalla horizontal como en un celular vertical.

```
 ╭───────────────────────────────── LA LAGUNA (lienzo) ──────────────────────────────────╮
 │                                                                                        │
 │                          ( Para leer )                                                 │
 │                          (   Blog    )                                                 │
 │                                ┊                                                       │
 │   ⬤ 1 Hola ━━━━━━━━━━━━ ⬤ 2 Te entiendo ━━━━━━━━━━━ ⬤ 3 Por dónde empezar ┄┄┄┄╮       │
 │      /                     /te-entiendo                /por-donde-empezar       ┊       │
 │                                                              ┃           ◦ Endovenoso   │
 │                                                              ┃           ◦ Regenerativa │
 │                                                              ┃           ◦ Climaterio   │
 │                                                              ┃           ◦ Integral     │
 │                                                              ┃         ( Tratamientos ) │
 │                                                              ┃                          │
 │   ⬤ 5 Sobre mí ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ⬤ 4 Cómo trabajo ┄┄┄┄ ( Abordaje  │
 │      /sobre-mi                                           /como-trabajo         integral ) │
 │      escenas: mar · desvío · amor · búsqueda · hoy       escenas: 1 → 2 → 3 → 4          │
 │      ┃                                                                                  │
 │      ┃                                                                                  │
 │   ⬤ 6 Dónde atiendo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ ⬤ 7 Hablemos ~~ firma ~~         │
 │      /donde-atiendo                                      /contacto                      │
 │      escenas: consultorios · obras sociales              escenas: WhatsApp · formulario │
 │                                                                                        │
 ╰────────────────────────────────────────────────────────────────────────────────────────╯

  ━━━  hilo principal (recorrido de 7 estaciones)      ⬤  estación (isla grande)
  ┄┄┄  desvío a una página de profundidad              ( )  página (isla chica)
```

**Vista de mapa** (`/mapa`): la cámara se aleja y se ve la laguna completa. Las islas son enlaces. El tramo del hilo que ya recorriste aparece lleno; el resto, punteado. "Estás acá" marca la isla actual.

---

## 3. Estaciones del recorrido

Cada estación tiene su propia URL, cabe en una pantalla y termina con un botón que dice adónde lleva.

| # | Estación | URL | Escenas | Se personaliza con la elección | Botón principal | Salidas laterales |
|---|---|---|---|---|---|---|
| 1 | **Hola** | `/` | 1 | — | **"Así me siento →"** (con burbujas elegidas) · **"Prefiero recorrer sin elegir →"** (sin elección) | WhatsApp directo |
| 2 | **Te entiendo** | `/te-entiendo` | 1 | Primero aparecen las frases de pacientes que coinciden con lo que elegiste | **"Ver por dónde empezar →"** | "Leer sobre esto" (blog filtrado) |
| 3 | **Por dónde empezar** | `/por-donde-empezar` | 1 | Tratamiento sugerido + acceso a los otros tres | **"Ver cómo es la consulta →"** | "Conocer *[tratamiento]*" (entra a su página) |
| 4 | **Cómo trabajo** | `/como-trabajo` | 4 | — | Por escena: "Miramos todo →", "Armamos tu plan →", "Te acompaño →". Al final: **"Conocer quién te acompaña →"** | "Leer el abordaje integral" |
| 5 | **Sobre mí** ("Así me reinventé") | `/sobre-mi` | 5 | — | Por escena: "Un desvío →", "Me enamoré →"… Al final: **"Ver dónde atiendo →"** | — |
| 6 | **Dónde atiendo** | `/donde-atiendo` | 2 | — | **"Escribirme para pedir turno →"** | WhatsApp por consultorio ("Pedir turno en Sur Salud") |
| 7 | **Hablemos** | `/contacto` | 2 | Mensaje de WhatsApp precargado y **editable** | **"Abrir WhatsApp con este mensaje"** · **"Enviar mi consulta"** | "Volver al mapa" · "Leer algo mientras tanto" |

### Las escenas

- **Cómo trabajo:** Te escucho → Miramos todo → Armamos tu plan → Te acompaño. Acá la numeración sí tiene sentido porque es un proceso en orden.
- **Sobre mí:** el mar → un desvío (veterinaria e ingreso a medicina) → "me enamoré de la obstetricia y la ginecología" → la búsqueda de otras medicinas → hoy, con su formación y la MP 9275.
- **Dónde atiendo:** consultorios (3 tarjetas) → obras sociales.
- **Hablemos:** WhatsApp → formulario.

Cada escena tiene su ancla (`/sobre-mi#hoy`), así se puede compartir. **Sin JavaScript, las escenas se apilan y se leen con scroll**, de modo que el contenido está siempre en el HTML.

---

## 4. Páginas de profundidad

Estas páginas se abren haciendo zoom sobre una isla. Como acá se viene a leer, **sí tienen scroll**.

| Página | URL | Se llega desde |
|---|---|---|
| Abordaje integral | `/abordaje-integral` | Cómo trabajo · mapa |
| Tratamientos (índice) | `/tratamientos` | Por dónde empezar · mapa |
| Abordaje endovenoso ★ | `/tratamientos/abordaje-endovenoso` | ídem |
| Ginecología regenerativa y funcional ★ | `/tratamientos/ginecologia-regenerativa-y-funcional` | ídem |
| Climaterio integral | `/tratamientos/climaterio-integral` | ídem |
| Ginecología integral | `/tratamientos/ginecologia-integral` | ídem |
| Blog (índice) | `/blog` | Te entiendo · mapa |
| Nota | `/blog/[slug]` | Blog · tratamientos relacionados |
| Política de privacidad | `/privacidad` | Pie de página · formulario (no aparece en el mapa) |

**Las páginas también sirven para entrar al sitio desde un anuncio.** Si alguien llega desde Meta Ads directo a `/tratamientos/abordaje-endovenoso`, la página carga sin animación de entrada. Arriba ve un aviso discreto: "Esto es parte de un recorrido · Empezar desde el principio".

---

## 5. Mejoras que propongo sobre el brief

1. **Las burbujas del hero permiten elegir más de una (hasta 3).** En el climaterio los síntomas casi nunca vienen solos. Tocar una burbuja la marca; el botón cambia de "Prefiero recorrer sin elegir →" a **"Así me siento →"**, en la voz de la visitante. Igual es un solo toque más para avanzar.
2. **Junté estación y página cuando el contenido es el mismo.** *Dónde atiendo* y *Hablemos/Contacto* son una sola URL cada una (`/donde-atiendo`, `/contacto`). *Quién soy* y *Sobre mí* también (`/sobre-mi`). Así evitamos dos formularios, dos fichas de consultorios y contenido repetido que compite en Google.
3. **El mensaje de WhatsApp se muestra antes de enviarlo y se puede editar.** Se ve como un globo de chat: "Así le va a llegar a la secretaria". La visitante controla lo que manda sobre su salud. Eso da confianza y también cuida su privacidad.
4. **El síntoma nunca viaja en la URL ni a la medición.** Se guarda solo en `sessionStorage`. Los eventos que van al Píxel de Meta y a analytics son genéricos ("Contact", "Lead"), sin el síntoma ni el tratamiento. Es un dato de salud sensible (Ley 25.326), y además Meta restringe los eventos de salud desde 2025.
5. **"Te entiendo" se conecta con el blog.** El enlace "Leer sobre esto" abre notas relacionadas con lo que elegiste, a través de los tratamientos asociados.
6. **El hilo termina en su firma** (en la tipografía de acento) en la estación Hablemos. Cierra el recorrido como una carta.
7. **Testimonios:** el componente queda listo y oculto, tal como pidieron. **Antes de activarlo hay que consultar al Colegio Médico de Tucumán**, porque varias normas de publicidad médica en Argentina limitan los testimonios de pacientes.

---

## 6. Personalización según la elección

| Burbuja | Frase que aparece primero en "Te entiendo" | Tratamientos sugeridos (en orden) |
|---|---|---|
| sin energía | "Me levanto cansada, aunque haya dormido." [validar] | Endovenoso → Climaterio |
| con sofocos | "Me da un calor de golpe y quiero salir corriendo." [validar] | Climaterio |
| no duermo bien | "Me despierto a las 3 y no me vuelvo a dormir." | Climaterio → Endovenoso |
| irritable | "Salto por cualquier cosa y después me siento mal." [validar] | Climaterio |
| sin deseo | "Quiero a mi pareja, pero no tengo ganas." [validar] | Climaterio → Regenerativa |
| incómoda en mi intimidad | "Me molesta y me da vergüenza decirlo." [validar] | Regenerativa → Climaterio |
| con ganas de rendir más | "Quiero volver a sentirme con pilas." [validar] | Endovenoso |
| bien, quiero mi control | "Estoy bien, pero quiero seguir así." [validar] | Ginecología integral |
| *(sin elección)* | "Ya no me reconozco en el espejo." · "Pensé que era normal y había que aguantar." | Se muestran los 4; los 2 destacados primero |

- **Con varias burbujas elegidas** suma el orden de prioridad. Si hay empate, gana el tratamiento destacado.
- **Texto de "Por dónde empezar":** "Por lo que me contás, podríamos empezar hablando de **Climaterio integral**. Lo definimos juntas en la consulta, según tu evaluación." No promete nada ni indica tratamientos sin consulta.
- **WhatsApp precargado (ejemplo):** "Hola, María Eugenia. Vengo de tu web. Últimamente no duermo bien y tengo sofocos. Me gustaría pedir un turno para hablar de climaterio integral."
- **Las frases marcadas [validar]** las propongo yo. Tiene que revisarlas la doctora, porque son la voz de sus pacientes.
- **Todo esto se edita en Sanity:** cada documento `symptom` guarda la frase, los tratamientos en orden y el mensaje.

---

## 7. Cómo se mueve

| Acción | Movimiento | Duración | Con `prefers-reduced-motion` |
|---|---|---|---|
| Estación siguiente o anterior | Vuelo de cámara: se aleja un poco, recorre el hilo y se acerca. El tramo nuevo del hilo se dibuja. | ~800 ms | Fundido de 180 ms, hilo ya dibujado |
| Cambio de escena | Paneo corto dentro de la isla | ~450 ms | Fundido de 150 ms |
| Entrar a una página | Zoom: la isla crece hasta llenar la pantalla | ~550 ms | Fundido |
| Abrir el mapa | La cámara se aleja hasta ver toda la laguna | ~600 ms | Fundido |
| Botón "atrás" del navegador | El mismo vuelo, en sentido inverso | igual | igual |

**Para que no maree:** el zoom nunca supera 2,5× entre dos puntos, sin rotaciones ni rebotes, y solo se animan `transform` y `opacity`.

### Controles

- **→ / ←:** paso siguiente o anterior (escena o estación). Se desactivan mientras escribís en un campo.
- **M:** abre el mapa. **Esc:** cierra el mapa y vuelve a donde estabas.
- **Tab / Enter:** recorren y activan todo, con foco visible.
- **Celular:** deslizar hacia la izquierda o la derecha avanza o retrocede un paso. En las páginas con scroll no hay gesto horizontal, para no chocar con la lectura.
- Después de cada viaje, el foco va al título de la estación y el lector de pantalla anuncia "Estación 3 de 7: Por dónde empezar".

### Indicador de recorrido (siempre visible)

```
Celular (abajo, al alcance del pulgar)
┌─────────────────────────────────────────────┐
│  ‹   ● ● ◉ ○ ○ ○ ○   3 de 7      ◎ Mapa   ✆ │
└─────────────────────────────────────────────┘

Escritorio (abajo, centrado, tipo píldora)
        ╭──────────────────────────────────────────────────────────────╮
        │ ‹ Te entiendo   ● ● ◉ ○ ○ ○ ○  Por dónde empezar · 3 de 7   ◎ Mapa   ✆ WhatsApp │
        ╰──────────────────────────────────────────────────────────────╯

En una página de profundidad
        ╭────────────────────────────────────────────────────╮
        │ ‹ Volver al recorrido   Tratamientos › Climaterio   ◎ Mapa   ✆ │
        ╰────────────────────────────────────────────────────╯
```

- **"‹"** lleva a la estación anterior del hilo y su nombre aparece en el texto accesible ("Volver a Te entiendo").
- **El botón "atrás" del navegador** sigue el historial real.
- **Los puntos** son enlaces a cada estación, dentro de un `<nav aria-label="Recorrido">` con `aria-current="step"`.

---

## 8. Cómo se logra (resumen; el detalle va en la etapa 5)

- **Cada estación y cada página es una página Astro estática.** El contenido está en el HTML: se indexa y funciona sin JavaScript.
- **Astro `<ClientRouter />`** se ocupa de navegar sin recargar, del historial y del botón "atrás".
- **La laguna** (islas y el hilo en SVG) es una capa que persiste entre páginas (`transition:persist`), así que no se vuelve a dibujar en cada navegación.
- **La cámara se mueve con Web Animations API, sin GSAP.** Por navegación se anima un solo `transform` sobre esa capa, y eso corre en el hilo de composición del navegador. GSAP sumaría unos 25 KB sin ganancia real para un solo movimiento, y con la API nativa respetar `prefers-reduced-motion` es directo.
- **La curva del vuelo** (alejarse, pasar y acercarse) se calcula una vez y se aplica como fotogramas clave.
- **La posición de cada isla** (x, y) se carga en Sanity, en `journeyStation`. La doctora puede reordenar o agregar estaciones sin tocar código.

---

## 9. Decisiones que tomé ante ambigüedades

- **Prefijo de URL:** las estaciones van sin prefijo, con URLs cortas y fáciles de leer. → Se comparten mejor por WhatsApp e Instagram.
- **Scroll:** las estaciones no tienen scroll; las páginas de profundidad sí. → Una nota de blog no entra en una sola pantalla y no tiene sentido forzarlo.
- **"Volver atrás":** el botón del indicador lleva a la estación anterior del hilo y el botón del navegador sigue el historial. → Son dos necesidades distintas y cada una tiene su control.
- **Mapa:** tiene URL propia (`/mapa`). → Se puede compartir y funciona como índice del sitio, también sin JavaScript.
- **Privacidad:** no aparece en el mapa. → Es un trámite legal, no parte del recorrido.
