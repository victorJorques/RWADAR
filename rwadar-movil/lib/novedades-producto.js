'use strict';
/* ---------------------------------------------------------------------
   Copia de respaldo de las «Novedades de RWAdar» (12/11/2026)
   ---------------------------------------------------------------------
   La fuente es rwadar-site/datos/novedades-producto.json (la web la sirve en
   https://rwadar.pages.dev/datos/novedades-producto.json). La app la lee de
   ahí; esta copia se usa sin red y antes de la primera descarga, y gana la
   versión más nueva de las dos (lib/novedades-rwadar.js).

   No se edita a mano: la escribe `node rwadar-novedades-producto.js` (en la
   raíz del repositorio), que copia también fixtures/novedades-producto.ejemplo.json.
   tests/novedades-producto.test.cjs y probar-web comprueban que los tres
   coinciden y que la app acepta el de la web.
   --------------------------------------------------------------------- */
const NOVEDADES_PRODUCTO = {
  "version": "2026-12-06",
  "titulo": "Novedades de RWAdar",
  "en": {
    "titulo": "RWAdar news"
  },
  "resumen": [
    {
      "id": "en-60-segundos",
      "icono": "reproducir",
      "titulo": "Las novedades, en 60 segundos",
      "texto": "Como una historia: toca a la derecha para pasar. Vuelve a verla desde Inicio.",
      "en": {
        "titulo": "What's new, in 60 seconds",
        "texto": "Like a story: tap on the right to move on. Watch it again from Home."
      }
    },
    {
      "id": "pregunta-a-rwadar",
      "icono": "chat",
      "titulo": "Pregunta a RWAdar",
      "texto": "Escribe tu duda y te responde con lo publicado y la ficha al lado. Sin inventar.",
      "en": {
        "titulo": "Ask RWAdar",
        "texto": "Type your question and it answers with what is published and the page alongside. No making things up."
      }
    },
    {
      "id": "avisame-si-cambia",
      "icono": "seguir",
      "titulo": "Avísame si cambia",
      "texto": "En cada oferta. Te decimos qué ha cambiado, con lo de antes y lo de ahora.",
      "en": {
        "titulo": "Tell me if it changes",
        "texto": "On every offer. We tell you what changed, with before and now."
      }
    },
    {
      "id": "niveles-academy",
      "icono": "nivel",
      "titulo": "La Academy, por niveles",
      "texto": "Termina un nivel y se desbloquea el siguiente, con tu insignia.",
      "en": {
        "titulo": "The Academy, in levels",
        "texto": "Finish a level and the next one unlocks, with your badge."
      }
    },
    {
      "id": "tu-anio",
      "icono": "resumen",
      "titulo": "Tu 2026 en RWAdar",
      "texto": "El año del radar en cifras y lo que has hecho tú. Hasta el 31 de enero.",
      "en": {
        "titulo": "Your 2026 on RWAdar",
        "texto": "The radar's year in numbers and what you did. Until 31 January."
      }
    },
    {
      "id": "avisos-al-abrir",
      "icono": "notificacion",
      "titulo": "Los avisos, desde el primer día",
      "texto": "En el móvil, al abrir RWAdar te preguntamos si quieres avisos. Se quitan cuando quieras.",
      "en": {
        "titulo": "Alerts, from day one",
        "texto": "On your phone, when you open RWAdar we ask if you want alerts. Turn them off any time."
      }
    }
  ],
  "detalle": [
    {
      "id": "en-60-segundos",
      "titulo": "Las novedades de RWAdar, en 60 segundos",
      "parrafos": [
        "Cuando haya novedades, al abrir RWAdar las verás a pantalla completa, como una historia: una pantalla por novedad, que pasa sola.",
        "Toca a la derecha para pasar, a la izquierda para volver y mantén el dedo para pararla. La cruz la cierra.",
        "Si la cierras, la tienes unos días en Inicio, arriba, y siempre en Perfil › Novedades de RWAdar."
      ],
      "pasos": [
        "Abre RWAdar o, en Inicio, pulsa «Novedades en 60 segundos»."
      ],
      "en": {
        "titulo": "RWAdar news, in 60 seconds",
        "parrafos": [
          "When there is something new, opening RWAdar shows it full screen, like a story: one screen per feature, which moves on by itself.",
          "Tap on the right to move on, on the left to go back, and hold your finger down to pause it. The cross closes it.",
          "If you close it, it stays at the top of Home for a few days, and always in Profile › RWAdar news."
        ],
        "pasos": [
          "Open RWAdar or, on Home, tap «What's new in 60 seconds»."
        ]
      }
    },
    {
      "id": "pregunta-a-rwadar",
      "titulo": "Pregunta a RWAdar: el chat del radar",
      "parrafos": [
        "Escribe una pregunta como «¿Qué es tokenizar?», «Ofertas de inmuebles» o el nombre de una plataforma, y te responde con lo que RWAdar ha comprobado: supervisión, para quién es, mínimo y alertas, con la ficha al lado para abrirla.",
        "Solo responde con lo publicado en RWAdar. Si no lo sabe, lo dice, y no recomienda invertir en nada: no es asesoramiento.",
        "Lo que escribes no sale de tu móvil ni de tu navegador: las respuestas se buscan ahí mismo."
      ],
      "pasos": [
        "Pulsa el botón redondo de «Pregunta a RWAdar», abajo a la derecha, o la tarjeta de Inicio.",
        "Escribe tu pregunta o elige una de las sugeridas."
      ],
      "en": {
        "titulo": "Ask RWAdar: the radar's chat",
        "parrafos": [
          "Type a question such as «What is tokenising?», «Property offers» or the name of a platform, and it answers with what RWAdar has checked: supervision, who it is for, minimum and alerts, with the page alongside to open it.",
          "It only answers with what RWAdar has published. If it does not know, it says so, and it does not recommend investing in anything: it is not advice.",
          "What you type does not leave your phone or browser: answers are looked up right there."
        ],
        "pasos": [
          "Tap the round «Ask RWAdar» button, bottom right, or the card on Home.",
          "Type your question or pick one of the suggestions."
        ]
      }
    },
    {
      "id": "avisame-si-cambia",
      "titulo": "Avísame si cambia: lo que sigues, al día",
      "parrafos": [
        "En la ficha de cada oferta hay un botón «Avísame si cambia». Al pulsarlo, RWAdar guarda lo que publica hoy: estado, mínimo, plazo, rentabilidad publicada, avisos… (Las plataformas ya tenían «Seguir esta plataforma».)",
        "Cuando el catálogo cambia, en cuanto entras ves arriba en Inicio qué ha cambiado, con lo de antes y lo de ahora. Si algo se retira, también te lo decimos.",
        "Se guarda en tu dispositivo. Con los avisos activados, además te llega una notificación cada vez que se actualiza el catálogo."
      ],
      "pasos": [
        "Abre la ficha de una oferta.",
        "Pulsa «Avísame si cambia». Para dejar de seguirla, vuelve a pulsarlo."
      ],
      "en": {
        "titulo": "Tell me if it changes: what you follow, up to date",
        "parrafos": [
          "Every offer page has a «Tell me if it changes» button. When you tap it, RWAdar saves what it publishes today: status, minimum, term, published return, warnings… (Platforms already had «Follow this platform».)",
          "When the catalogue changes, as soon as you come in you see at the top of Home what changed, with before and now. If something is withdrawn, we tell you too.",
          "It is saved on your device. With alerts on, you also get a notification every time the catalogue is updated."
        ],
        "pasos": [
          "Open the page of an offer.",
          "Tap «Tell me if it changes». To stop following it, tap it again."
        ]
      }
    },
    {
      "id": "niveles-academy",
      "titulo": "La Academy, por niveles y con insignias",
      "parrafos": [
        "Las 9 lecciones de la Academy van en 3 niveles. Al terminar las 3 lecciones de un nivel se desbloquea el siguiente y ganas su insignia: Explorador, Analista y Experto.",
        "Una lección se termina marcándola como leída o aprobando su test (6 de cada 10 aciertos). Lo que ya habías hecho se queda hecho.",
        "En la Academy ves tu nivel, lo que te falta para el siguiente y tus hitos, como el pleno en un test."
      ],
      "pasos": [
        "Entra en la Academy y empieza por el Nivel 1."
      ],
      "en": {
        "titulo": "The Academy, in levels and with badges",
        "parrafos": [
          "The Academy's 9 lessons come in 3 levels. Finishing the 3 lessons of a level unlocks the next one and earns its badge: Explorer, Analyst and Expert.",
          "You finish a lesson by marking it as read or passing its test (6 out of 10 right). What you had already done stays done.",
          "In the Academy you see your level, what is left for the next one and your milestones, such as full marks in a test."
        ],
        "pasos": [
          "Open the Academy and start with Level 1."
        ]
      }
    },
    {
      "id": "tu-anio",
      "titulo": "Tu 2026 en RWAdar",
      "parrafos": [
        "Hasta el 31 de enero, en Inicio tienes el resumen del año: cuántas plataformas hay en el radar y cuántas eran al empezar, el mes con más altas, las ofertas, las zonas del mundo y los tipos de activo.",
        "Y lo tuyo: tus lecciones e insignia de la Academy y lo que sigues. Se calcula en tu dispositivo; no se envía a ningún sitio.",
        "Al final puedes compartirlo, si quieres."
      ],
      "pasos": [
        "En Inicio, pulsa «Tu 2026 en RWAdar»."
      ],
      "en": {
        "titulo": "Your 2026 on RWAdar",
        "parrafos": [
          "Until 31 January, Home has the year in review: how many platforms are on the radar and how many there were at the start, the busiest month, the offers, the regions and the asset types.",
          "And yours: your Academy lessons and badge and what you follow. It is worked out on your device; it is not sent anywhere.",
          "At the end you can share it, if you like."
        ],
        "pasos": [
          "On Home, tap «Your 2026 on RWAdar»."
        ]
      }
    },
    {
      "id": "avisos-al-abrir",
      "titulo": "Los avisos, desde el primer día",
      "parrafos": [
        "En la app, al abrirla te preguntamos si quieres avisos de lo nuevo en RWAdar. Si dices que sí, el móvil te pide el permiso y listo.",
        "Si prefieres que no, pulsa «Ahora no». En la web del móvil, igual, con el botón de la ventana.",
        "Puedes quitarlos cuando quieras en Perfil › Avisos o en los ajustes del móvil."
      ],
      "pasos": [
        "Pulsa «Activar avisos» y acepta cuando el móvil te pregunte."
      ],
      "en": {
        "titulo": "Alerts, from day one",
        "parrafos": [
          "In the app, when you open it we ask whether you want alerts about what is new on RWAdar. If you say yes, your phone asks for permission and that's it.",
          "If you would rather not, tap «Not now». On the mobile website, the same, with the button in the window.",
          "You can turn them off any time in Profile › Alerts or in your phone settings."
        ],
        "pasos": [
          "Tap «Turn on alerts» and accept when your phone asks."
        ]
      }
    },
    {
      "id": "avisos-movil",
      "titulo": "Avisos en tu móvil",
      "parrafos": [
        "Cuando haya algo nuevo en RWAdar, te puede llegar un aviso al móvil.",
        "Es gratis y lo eliges tú: solo te llegan si los activas, y no hace falta cuenta. Los puedes quitar cuando quieras en Perfil › Avisos o en los ajustes del móvil.",
        "En iPhone, primero añade la web a la pantalla de inicio: en Safari, pulsa el botón Compartir y después «Añadir a pantalla de inicio». Luego abre RWAdar desde ese icono.",
        "En Android, puedes hacerlo en la app de RWAdar o en la web, desde el navegador del móvil."
      ],
      "pasos": [
        "Ve a Perfil › Avisos. No hace falta cuenta: en la app, si no has entrado, están en la primera pantalla.",
        "Pulsa «Activar notificaciones en este móvil» y acepta cuando el móvil te pregunte.",
        "Si has entrado en tu cuenta (en la web o en la app), activa «Avisos de novedades» y después «Notificaciones en este móvil»."
      ],
      "en": {
        "titulo": "Alerts on your phone",
        "parrafos": [
          "When there is something new on RWAdar, you can get an alert on your phone.",
          "It is free and your choice: you only get them if you turn them on, and you don't need an account. You can turn them off whenever you like in Profile › Alerts or in your phone settings.",
          "On iPhone, first add the website to your home screen: in Safari, tap the Share button and then «Add to Home Screen». Then open RWAdar from that icon.",
          "On Android, you can do it in the RWAdar app or on the website, from your phone's browser."
        ],
        "pasos": [
          "Go to Profile › Alerts. You don't need an account: in the app, if you haven't signed in, they are on the first screen.",
          "Tap «Turn on notifications on this phone» and accept when your phone asks.",
          "If you have signed in to your account (on the website or in the app), turn on «News notices» and then «Notifications on this phone»."
        ]
      }
    }
  ]
};

module.exports = { NOVEDADES_PRODUCTO };
