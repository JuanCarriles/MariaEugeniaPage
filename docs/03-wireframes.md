# Etapa 3 · Wireframes

**Estructura común a todas las estaciones** (`100svh`, sin scroll):

- **Cabecera** (alto fijo y chico): nombre y MP a la izquierda; WhatsApp a la derecha, siempre visible.
- **Escenario**: ocupa todo el alto disponible y el contenido se centra en una grilla de hasta 1100 px.
- **Indicador de recorrido**: abajo, mini hilo con puntos, "3 de 7", volver y mapa.

El fondo de cada estación es el color de su isla:

| Estación | Color de la isla |
|---|---|
| Hola | nube |
| Te entiendo | papel |
| Por dónde empezar | agua |
| Cómo trabajo | nube |
| Sobre mí | papel |
| Dónde atiendo | agua |
| Hablemos | laguna profunda (la única oscura: el cierre) |

---

## 1 · Hola (`/`)

```
ESCRITORIO 1440×900
┌──────────────────────────────────────────────────────────────────────────┐
│ Dra. María Eugenia Moyano · MP 9275              [✆ Escribime por WhatsApp]│
│                                                                          │
│   Hola, soy                    (acento)            ╭────────────╮         │
│   María Eugenia                (display XL)       ╱   FOTO       ╲  ← sticker│
│   Ginecóloga. Te escucho sin juzgar.             │  retrato 4:5  │   rotado │
│                                                   ╲  recortada   ╱   −3°    │
│   ¿Cómo te sentís hoy?         (título)            ╰────────────╯          │
│   ( sin energía ) ( con sofocos ) ( no duermo bien )   [etiqueta: "8 años   │
│   ( irritable ) ( sin deseo ) ( incómoda en mi intimidad )  acompañando"]  │
│   ( con ganas de rendir más ) ( bien, quiero mi control )                  │
│                                                                          │
│   [ Prefiero recorrer sin elegir → ]   ← pasa a "Así me siento →" al elegir │
│                                                                          │
│        ╭ ‹  ●─◉─○─○─○─○─○  Hola · 1 de 7     ◎ Mapa ╮                     │
└──────────────────────────────────────────────────────────────────────────┘

CELULAR 360×640                      HORIZONTAL 667×375
┌────────────────────────────┐       ┌─────────────────────────────────────────────┐
│ Dra. Moyano · MP 9275  [✆] │       │ Dra. Moyano · MP 9275                  [✆]  │
│ (foto)  Hola, soy          │       │ ╭─────╮ Hola, soy María Eugenia              │
│ (64px)  María Eugenia      │       │ │foto │ ¿Cómo te sentís hoy?                 │
│ ¿Cómo te sentís hoy?       │       │ ╰─────╯ (sin energía)(con sofocos)(no duermo)│
│ (sin energía)(con sofocos) │       │         (irritable)(sin deseo)(incómoda…)   │
│ (no duermo bien)(irritable)│       │         (rendir más)(quiero mi control)      │
│ (sin deseo)(incómoda en mi │       │         [ Prefiero recorrer sin elegir → ]   │
│  intimidad)(con ganas de   │       │ ‹ ●◉○○○○○ 1 de 7                     ◎ Mapa │
│  rendir más)(bien, quiero  │       └─────────────────────────────────────────────┘
│  mi control)               │       En pantallas de menos de 560 px de alto, la foto
│ [Prefiero recorrer sin  →] │       pasa al costado, se oculta el subtítulo y las
│ ‹ ●◉○○○○○ 1 de 7    ◎ Mapa │       burbujas se achican.
└────────────────────────────┘
```

**Burbujas:** son botones con `aria-pressed`, se puede elegir hasta 3 y al tocarlas se rellenan de orquídea con un tilde de línea.

---

## 2 · Te entiendo (`/te-entiendo`)

```
ESCRITORIO                                             CELULAR
┌─────────────────────────────────────────────┐       ┌──────────────────────────┐
│ Esto lo escucho todos los días en consulta   │       │ Esto lo escucho todos    │
│                                             │       │ los días en consulta     │
│  ╭───────────────────────╮                  │       │ ╭──────────────────────╮ │
│  │ "Me despierto a las 3 │  ← tu frase      │       │ │"Me despierto a las 3…"│ │
│  │  y no me vuelvo a     │    (orquídea)    │       │ ╰─────────╮────────────╯ │
│  ╰─────╮─dormir."────────╯                  │       │  ╭────────────────────╮  │
│        ╭───────────────────────────╮        │       │  │"Ya no me reconozco…"│ │
│        │ "Ya no me reconozco en el │        │       │  ╰────────────────────╯  │
│        ╰──espejo."─────────────────╯        │       │ No sos vos. Y no tenés   │
│  ╭──────────────────────────────╮           │       │ por qué aguantarlo.      │
│  │ "Pensé que era normal y había │          │       │ [Ver por dónde empezar →]│
│  ╰──que aguantar."───────────────╯          │       │ Leer sobre esto          │
│                                             │       │ ‹ ●●◉○○○○ 2 de 7  ◎ Mapa │
│  No sos vos. Y no tenés por qué aguantarlo. │       └──────────────────────────┘
│  [ Ver por dónde empezar → ]  Leer sobre esto│
└─────────────────────────────────────────────┘
```

**Globos:** están en la tipografía de acento (es la voz de las pacientes), van levemente rotados y entran uno por uno, animando solo opacidad y desplazamiento. En celular se ven 3 y en escritorio 4.

---

## 3 · Por dónde empezar (`/por-donde-empezar`)

```
CON ELECCIÓN                                     SIN ELECCIÓN
┌────────────────────────────────────────┐      ┌────────────────────────────────────┐
│ Por lo que me contás, podríamos        │      │ Cuatro formas de acompañarte       │
│ empezar hablando de:                   │      │ ╭─★──────────╮ ╭─★──────────╮      │
│ ╭──────────────────────────────────╮   │      │ │Endovenoso  │ │Regenerativa│      │
│ │ [Sugerido para vos]              │   │      │ ╰────────────╯ ╰────────────╯      │
│ │ Climaterio integral              │   │      │ ╭────────────╮ ╭────────────╮      │
│ │ Resumen en 2 líneas.             │   │      │ │Climaterio  │ │Gine integral│     │
│ │ Conocer climaterio integral →    │   │      │ ╰────────────╯ ╰────────────╯      │
│ ╰──────────────────────────────────╯   │      │ Lo definimos juntas en la consulta │
│ También te puedo acompañar con:        │      │ [ Ver cómo es la consulta → ]      │
│ (Endovenoso) (Regenerativa) (Integral) │      └────────────────────────────────────┘
│ Lo definimos juntas en la consulta,    │
│ según tu evaluación.                   │
│ [ Ver cómo es la consulta → ]          │
└────────────────────────────────────────┘
```

Sin JavaScript se ve la versión "sin elección": los cuatro tratamientos vienen en el HTML y JavaScript solo los reordena y resalta.

---

## 4 · Cómo trabajo (`/como-trabajo`, 4 escenas)

```
┌──────────────────────────────────────────────────────┐
│  ◉━━━━━○┄┄┄┄┄○┄┄┄┄┄○     ← mini hilo de las 4 etapas │
│  Te     Miramos Armamos Te                            │
│  escucho todo   tu plan acompaño                      │
│                                                      │
│  1 de 4                                              │
│  Te escucho                        ╭─────────╮       │
│  Empezamos por tu historia: qué     │ ícono   │       │
│  te pasa, cómo dormís, cómo estás.  │ de línea│       │
│  Sin apuro y sin juicio.            ╰─────────╯       │
│                                                      │
│  [ Miramos todo → ]                                  │
└──────────────────────────────────────────────────────┘
```

**Última escena:** el botón dice "Conocer quién te acompaña →" y abajo hay un link a "Leer el abordaje integral".

---

## 5 · Sobre mí (`/sobre-mi`, 5 escenas)

```
ESCENA 1 «El mar»                       ESCENA 5 «Hoy»
┌───────────────────────────────────┐   ┌───────────────────────────────────────┐
│ ╭─────────────╮  Así me reinventé │   │ ╭──────────╮ Hoy acompaño a mujeres en│
│ │ FOTO apoyo  │  Me apasionaba el │   │ │ FOTO Dra │ todas sus etapas, sobre   │
│ │ mar · 4:5   │  mar. Quería ser  │   │ │ consulto-│ todo en el climaterio.    │
│ │             │  bióloga marina…  │   │ │ rio 4:5  │ · Tocoginecóloga (2019)   │
│ ╰─────────────╯  [ Un desvío → ]  │   │ ╰──────────╯ · Diplomatura UBA (2024)  │
└───────────────────────────────────┘   │              · Guardia sala de partos  │
                                        │              · Congreso Menopausia      │
                                        │ MP 9275   María Eugenia (firma)        │
                                        │ [ Ver dónde atiendo → ]                │
                                        └───────────────────────────────────────┘
```

En celular, la foto queda arriba con proporción 16:10 y el texto abajo. En pantallas bajas la foto se oculta.

---

## 6 · Dónde atiendo (`/donde-atiendo`, 2 escenas)

```
ESCENA 1                                          ESCENA 2
┌──────────────────────────────────────────┐      ┌───────────────────────────────┐
│ Dónde atiendo                            │      │ Obras sociales                │
│ ╭────────────╮╭────────────╮╭───────────╮│      │ Atiendo todas las obras       │
│ │GO Gineco-  ││Sur Salud   ││C.M. Palacio││     │ sociales colegiadas.          │
│ │logía       ││9 de Julio  ││Concepción  ││     │ [Prestadora directa: OSPe     │
│ │Marcos Paz  ││706         ││[dirección] ││     │  Petroleros]                  │
│ │285         ││            ││            ││     │ Consulta virtual: [confirmar] │
│ │Cómo llegar ││Cómo llegar ││            ││     │ [Escribirme para pedir turno→]│
│ │✆ Pedir turno││✆ Pedir turno││✆ Pedir turno││ └───────────────────────────────┘
│ ╰────────────╯╰────────────╯╰───────────╯│
│ [ Ver obras sociales → ]                 │
└──────────────────────────────────────────┘
```

En celular las tres tarjetas se apilan en versión compacta (nombre, dirección y dos enlaces).

---

## 7 · Hablemos (`/contacto`, 2 escenas, isla oscura)

```
ESCENA 1 · WhatsApp                               ESCENA 2 · Formulario
┌──────────────────────────────────────────┐      ┌──────────────────────────────┐
│ Hablemos                                  │      │ ¿Preferís escribirme acá?    │
│ Los turnos los coordina mi secretaria     │      │ Nombre      [__________]     │
│ por WhatsApp.                             │      │ WhatsApp o email [_______]   │
│      Así le va a llegar:                  │      │ ¿En qué te puedo ayudar?     │
│      ╭──────────────────────────────╮     │      │ [__________________________] │
│      │ Hola, María Eugenia. Vengo de │     │      │ ☐ Leí y acepto la política   │
│      │ tu web. Últimamente no duermo │ ✎   │      │   de privacidad.             │
│      │ bien… (editable)              │     │      │ [ Enviar mi consulta ]       │
│      ╰──────────────────────────────╯     │      └──────────────────────────────┘
│ [ Abrir WhatsApp con este mensaje ]       │
│ ¿Preferís escribir acá? →     ~María Eugenia~ ← el hilo termina en la firma
└──────────────────────────────────────────┘
```

---

## Páginas de profundidad (con scroll)

```
┌──────────────────────────────────────────┐
│ cabecera                                 │
│ Tratamientos › Climaterio integral       │
│ ╭────────────────────────────╮           │
│ │ Título (display)           │ FOTO 4:3   │
│ │ Resumen                    │           │
│ ╰────────────────────────────╯           │
│ Para quién es        ← globos de pacientes│
│ Cómo es, paso a paso ← lista ordenada    │
│ Qué puede incluir    ← etiquetas         │
│ Preguntas frecuentes ← <details>         │
│ [✆ Consultar por climaterio integral]    │
│ Notas relacionadas                       │
│ pie: MP 9275 · aviso médico · privacidad │
│ ╭ ‹ Volver al recorrido  ◎ Mapa ╮        │
└──────────────────────────────────────────┘
```

## Mapa (`/mapa`)

La laguna completa, encajada en la pantalla: en horizontal se ve la "S" de 3 filas y en vertical, la versión transpuesta de 3 columnas. Cada isla tiene una etiqueta HTML real (enlace) ubicada en porcentajes, así que el mapa funciona y se recorre con Tab aun sin JavaScript.
