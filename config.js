/**
 * ============================================================
 *  CONFIGURACIÓN DE LA PÁGINA DE CUMPLEAÑOS
 *  Edita estos textos y rutas de fotos para personalizarla.
 * ============================================================
 */
const CONFIG = {
  // Título que aparece en la pestaña del navegador
  tituloPestana: "Feliz cumpleee",

  // PANTALLA 1: Bienvenida
  intro: {
    titulo: "Feli Cumple Belén",
    emojiTitulo: ":D",
    subtitulo: "pulsa el botón",
    boton: "->",
  },

  // PANTALLA 2: Collage de fotos (6 fotos estilo Polaroid)
  // Coloca tus fotos dentro de la carpeta "fotos/" con estos nombres
  // o cambia el campo "src" por el nombre de tus archivos (.jpg, .png, .webp).
  recuerdos: {
    titulo: "Fotos",
    emojiTitulo: ":>",
    boton: "Siguiente →",
    fotos: [
      {
        src: "fotos/foto1.jpg",
        alt: "Foto 1",
        caption: "",
      },
      {
        src: "fotos/foto2.jpg",
        alt: "Foto 2",
        caption: "",
      },
      {
        src: "fotos/foto3.jpg",
        alt: "Foto 3",
        caption: "",
      },
      {
        src: "fotos/foto4.jpg",
        alt: "Foto 4",
        caption: "",
      },
      {
        src: "fotos/foto5.jpg",
        alt: "Foto 5",
        caption: "",
      },
      {
        src: "fotos/foto6.jpg",
        alt: "Foto 6",
        caption: "",
      },
    ],
  },

  // PANTALLA 3: Aviso de la carta (botón directo "ver")
  sobre: {
    texto: "ahora mis palabras JAJAJAJAJA",
    boton: "ver",
  },

  // PANTALLA 4: Carta de cumpleaños
  carta: {
    titulo: "Feliz cumpleaños Belén <3",
    corazones: "",
    parrafos: [
      "Pues bueno espero que te haya gustado lo anterior JASJAJS, la verdad pues te quiero desear sinceramente un feliz cumple, que tengas un gran día y que pases todos los años que vengan feliz aunque la espol sea muy exigente JAJSJAJASJ, pero weno, te queria agradecer asi mismo por todos los momentos que compartimos, los chistes, las bromas y cada uno de esos momentos que enserio significan mucho para mi, eres alguien muy especial para mi y lo sabes, también te queria recordar de que siempre que necesites algo puedes contar conmigo, y espero que podamos seguir juntos, te quiero muchisisisimo de verdad 🫶💗 y FELIZ CUMPLEAÑOS A LA MEJOR 🗣️🔥",
    ],
    firma: "Att: Diego (pos quien más :v)",
    botonFinal: "Volver",
  },
};
