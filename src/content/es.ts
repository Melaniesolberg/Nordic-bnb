import type { SiteContent } from "./types";

/**
 * Spanish. Prices in euros, as on the English site (converted from NOK at
 * approx. 10.7 NOK/EUR), written the Spanish way: "1.759 €".
 */
export const es: SiteContent = {
  meta: {
    title: "Fotos inmobiliarias, home staging virtual e impulso de venta | Eiendomly",
    description:
      "Mejores fotos de viviendas, cabañas y hoteles para Idealista, Airbnb, Booking.com y tu propia web. Mejora de fotos desde 179 €, entrega en 24 horas.",
  },
  seo: {
    home: {
      title: "Fotos inmobiliarias, home staging virtual e impulso de venta | Eiendomly",
      description:
        "Mejores fotos de viviendas, cabañas y hoteles para Idealista, Airbnb, Booking.com y tu propia web. Mejora de fotos desde 179 €, entrega en 24 horas.",
    },
    photoBoost: {
      title: "Mejora de fotos para Idealista y Airbnb – 179 € | Eiendomly",
      description:
        "Hasta 40 fotos inmobiliarias mejoradas por 179 €, entregadas en 24 horas. Incluye tres propuestas de título para el anuncio. Valen fotos hechas con el móvil.",
    },
    virtualStaging: {
      title: "Home staging virtual – 109 € por estancia | Eiendomly",
      description:
        "Muestra en qué se puede convertir una estancia vacía. Tú eliges el estilo y nosotros la amueblamos digitalmente. Ilustración etiquetada, con la foto original al lado.",
    },
    saleBoost: {
      title: "Impulso de venta – plan de mejoras antes de vender | Eiendomly",
      description:
        "Descubre qué pueden aportar unas mejoras sencillas antes de vender. Ilustración de antes y después y lista de la compra con precios, 189 € por estancia.",
    },
    photography: {
      title: "Fotografía inmobiliaria y visitas virtuales 360° en la Costa del Sol | Eiendomly",
      description:
        "Fotos inmobiliarias y visitas virtuales 360° interactivas para agencias y propietarios, para venta y alquiler. Costa del Sol, de Málaga a Marbella, y el sur de Noruega.",
    },
    order: {
      title: "Pide la mejora de fotos o el home staging virtual | Eiendomly",
      description:
        "Pide la mejora de fotos, el home staging virtual, el impulso de venta o un plan mensual. Envía un enlace a tus fotos y te respondemos en 24 horas en días laborables.",
    },
  },
  nav: {
    links: [
      { label: "Cómo funciona", href: "/es#system", wideOnly: true },
      { label: "Servicios", href: "/es#services" },
      { label: "Fotografía", href: "/es/fotografia-inmobiliaria" },
      { label: "Planes", href: "/es#avtaler" },
      { label: "A quién ayudamos", href: "/es#areas" },
      { label: "Sobre mí", href: "/es#about", wideOnly: true },
      { label: "Preguntas", href: "/es#faq" },
    ],
    cta: "Pedir mejora de fotos",
    toggleMenu: "Abrir menú",
    selectLanguage: "Elegir idioma",
  },
  hero: {
    eyebrow: "Mejora de fotos · Home staging virtual · Impulso de venta",
    headlineLines: ["Mejores fotos inmobiliarias", "para vender y alquilar"],
    subline:
      "Envíanos las fotos que tengas. Las dejamos listas para Idealista, Airbnb, Booking.com o la web del hotel, en 24 horas y desde 179 €. ¿No lo tienes claro? Prueba antes una foto gratis.",
    // The free sample is the main call to action: no risk for a first-time customer.
    ctaPrimary: "Pide una foto de prueba gratis",
    ctaSecondary: "Pedir mejora de fotos",
    beats: [
      {
        eyebrow: "Mejora de fotos",
        heading: "Fotos luminosas, nítidas y rectas.",
        body: "Ajustamos la luz, el color y las líneas, y retiramos pequeños objetos sueltos. Valen fotos hechas con el móvil.",
      },
      {
        eyebrow: "Listas para usar",
        heading: "Listas en 24 horas.",
        body: "Recibes todas las fotos mediante un enlace, revisadas antes de la entrega.",
      },
    ],
    locationTag: "Noruega",
  },
  problem: {
    eyebrow: "Primera impresión",
    heading: "Un anuncio tiene unos pocos segundos",
    seconds: 2.7,
    unit: "s",
    timeStat: {
      value: "2,7 s",
      text: "Los compradores dedicaban de media 2,7 segundos a un anuncio en los resultados de búsqueda antes de hacer clic o pasar al siguiente.",
      source: "Rightmove, Reino Unido, 2012",
    },
  },
  photoBoost: {
    eyebrow: "Mejora de fotos",
    heading: "Mira la diferencia",
    body: "La misma foto, antes y después. Ajustamos la luz, el color y la nitidez, enderezamos las líneas y retiramos pequeños objetos sueltos. Revisamos cada foto antes de entregártela.",
    hint: "Arrastra para comparar.",
    beforeLabel: "Foto original",
    afterLabel: "Tras la mejora de fotos",
    beforeAlt: "Foto original de un salón, antes de la mejora de fotos",
    afterAlt: "El mismo salón tras la mejora de fotos, con la luz, el color y la nitidez ajustados",
    caption: "Luz, color y líneas ajustados. Pequeños objetos sueltos retirados.",
  },
  showcase2: {
    eyebrow: "Home staging virtual",
    heading: "Muestra en qué se puede convertir una estancia vacía",
    body: "Cuesta imaginarse una estancia vacía. La amueblamos digitalmente para que compradores e inquilinos vean cómo se puede usar. 109 € por estancia, con la foto original al lado.",
    hint: "Arrastra para comparar.",
    beforeLabel: "Foto original",
    afterLabel: "Home staging virtual – ilustración",
    beforeAlt: "Foto original de un salón vacío con grandes ventanales",
    afterAlt: "El mismo salón amueblado digitalmente con sofá, mesa y plantas – home staging virtual, ilustración",
    caption: "Paredes, suelos y ventanas son como en el original.",
    link: "Ver precios y ejemplos",
  },
  howItWorks: {
    eyebrow: "Tres pasos",
    heading: "Cómo funciona",
    steps: [
      { title: "Envía tus fotos", description: "Comparte un enlace a tus fotos o a tu anuncio. Valen fotos hechas con el móvil." },
      { title: "Nosotros hacemos el trabajo", description: "Mejoramos las fotos y revisamos cada una antes de la entrega." },
      { title: "Úsalas", description: "Recibes las fotos mediante un enlace, listas para publicar." },
    ],
    channels: ["Idealista", "Airbnb", "Booking.com"],
  },
  cases: {
    eyebrow: "Ejemplos",
    heading: "Mira la diferencia.",
    improvedLabel: "Tras la mejora de fotos",
    beforeLabel: "Foto original",
    captions: {
      stue: "Salón más luminoso y nítido, horizonte enderezado y pequeños objetos sueltos retirados.",
      kjokken: "Luz más cálida y colores más limpios en la cocina.",
      soverom: "Dormitorio con mejor luz y más nitidez.",
    },
  },
  services: {
    eyebrow: "Servicios",
    heading: "Tres servicios, precios fijos",
    items: [
      {
        key: "photoBoost",
        title: "Mejora de fotos",
        price: "179 €",
        priceNote: "hasta 40 fotos",
        description: "Para fotos luminosas y claras de la propiedad tal como está hoy.",
        features: [
          "Hasta 40 fotos mejoradas",
          "Elegimos la mejor foto para la portada",
          "Tres propuestas de título para el anuncio",
          "Entrega en 24 horas",
          "Prueba antes una foto gratis",
        ],
        note: "Ejemplo: si alquilas por 110 € la noche, la mejora de fotos se amortiza en dos noches.",
        linkLabel: "Más sobre la mejora de fotos",
      },
      {
        key: "virtualStaging",
        title: "Home staging virtual",
        price: "109 €",
        priceNote: "por estancia",
        description: "Para estancias vacías o en las que los muebles no se incluyen.",
        features: [
          "Tú eliges el estilo",
          "Etiquetada como «Home staging virtual – ilustración. Muebles no incluidos.»",
          "La foto original al lado",
          "Para venta y alquiler de larga duración",
        ],
        note: "Ejemplo: un salón y dos dormitorios cuestan 327 €. El home staging físico de un piso de tres habitaciones empieza en aprox. 1.580 € con las estilistas que hemos consultado.",
        linkLabel: "Más sobre el home staging virtual",
      },
      {
        key: "saleBoost",
        title: "Impulso de venta",
        price: "189 €",
        priceNote: "por estancia, máx. 929 € por toda la vivienda",
        description: "Para vendedores que quieren mostrar qué pueden aportar unas mejoras sencillas en las estancias que restan atractivo a la vivienda.",
        features: [
          "Tú eliges las estancias, por ejemplo cocina y baño",
          "Ilustración de antes y después, etiquetada como «Ilustración – no realizado»",
          "Lista de la compra con productos, precios y enlaces",
          "Qué puedes hacer tú y qué requiere un profesional",
        ],
        note: "Ejemplo: una cocina y un baño cuestan 378 €. En una vivienda de 280.000 €, es el 0,13 % del precio.",
        linkLabel: "Más sobre el impulso de venta",
      },
    ],
    termsHeading: "Precios y pago",
    termsNote: "Los precios incluyen IVA. A las agencias inmobiliarias se les factura sin IVA. Se factura después de la entrega.",
  },
  plans: {
    eyebrow: "Planes",
    heading: "Planes mensuales para agentes y gestores",
    intro: "¿Varias propiedades al mes? Pagas menos por trabajo y recibes una sola factura.",
    items: [
      {
        key: "brokerPlan",
        title: "Plan Agente",
        audience: "Para agentes y agencias inmobiliarias",
        price: "929 €",
        pricePeriod: "al mes",
        value: "1.759 €",
        savings: "Ahorras 830 € (aprox. 47 %) si lo usas por completo",
        featured: true,
        features: [
          "Mejora de fotos para hasta 8 propiedades",
          "Hasta 40 fotos por propiedad",
          "Home staging virtual de 3 estancias",
          "Mejora de fotos adicional: 139 €",
        ],
        cta: "Pedir el Plan Agente",
      },
      {
        key: "managerPlan",
        title: "Plan Gestor",
        audience: "Para gestores de alquileres",
        price: "459 €",
        pricePeriod: "al mes",
        value: "716 €",
        savings: "Ahorras 257 € (aprox. 36 %) si lo usas por completo",
        features: [
          "Mejora de fotos para hasta 4 unidades",
          "Hasta 40 fotos por unidad",
          "Home staging virtual se pide aparte",
          "Mejora de fotos adicional: 139 €",
        ],
        cta: "Pedir el Plan Gestor",
      },
    ],
    valueLabel: "Por separado:",
    terms: ["Permanencia mínima de 3 meses y después 1 mes de preaviso", "Se factura a principios de mes", "Los trabajos no usados caducan a final de mes"],
    note: "El impulso de venta se pide aparte.",
  },
  photographyTeaser: {
    eyebrow: "Fotografía en la vivienda",
    heading: "Fotografía inmobiliaria y visitas virtuales 360°",
    body: "¿Necesitas fotos nuevas? Fotografío la vivienda y creo una visita virtual 360° interactiva, para que los interesados se hagan una idea clara antes de la visita. Para agencias inmobiliarias y propietarios particulares, para venta y alquiler.",
    regions: [
      { name: "Costa del Sol", detail: "De Málaga a Marbella." },
      { name: "Vestfold y Grenland, Noruega", detail: "De Tønsberg a Langesund, incluidos Sandefjord, Larvik, Skien y Porsgrunn." },
    ],
    note: "Precio a consultar. Escríbenos para pedir un presupuesto sin compromiso y fechas disponibles.",
    cta: "Pedir presupuesto",
    link: "Más sobre la fotografía inmobiliaria",
  },
  audiences: {
    eyebrow: "A quién ayudamos",
    heading: "Para viviendas, cabañas y hoteles",
    items: [
      { name: "Anfitriones de Airbnb", description: "Fotos luminosas y honestas que muestran el alojamiento tal como lo encontrarán los huéspedes." },
      { name: "Propietarios particulares", description: "Muestra con claridad las estancias, la luz y la distribución en tu anuncio de alquiler." },
      { name: "Vendedores de vivienda", description: "Mejores fotos, estancias vacías amuebladas o un plan de mejoras sencillas antes de vender." },
      { name: "Agentes inmobiliarios", description: "Mejora de fotos, home staging virtual e impulso de venta, para una propiedad o para muchas." },
      { name: "Hoteles", description: "Muestra las habitaciones y las zonas comunes en tu propia web tal como las vivirán los huéspedes." },
      { name: "Propietarios de cabañas", description: "Muestra la cabaña en su mejor versión, del salón a la zona exterior." },
    ],
  },
  about: {
    eyebrow: "Sobre mí",
    heading: "Hola, soy Melanie",
    paragraphs: [
      "Me formé en marketing digital y llevo un par de años trabajando en ello. Me interesa mucho cómo las herramientas de IA pueden mejorar las cosas, y en eso se basa Eiendomly.",
      "En trabajos y proyectos he visto muchas viviendas, cabañas y hoteles que en persona son mucho mejores que en sus fotos. Es una pena. A menudo hace falta muy poco para que la gente vea por qué merece la pena fijarse en la cabaña o el hotel, o que la vivienda es una ganga con unos pequeños cambios. El piso del que nadie esperaba mucho puede convertirse en el nuevo hogar de alguien.",
      "Me encanta una buena oferta, de esas en las que lo que inviertes te devuelve mucho. Eso es lo que quiero que Eiendomly sea para ti.",
      "Llevo Eiendomly yo misma, así que tratas conmigo de principio a fin, desde el pedido hasta las fotos terminadas. Y las fotos son siempre honestas: nunca cambio paredes, ventanas, suelos ni vistas, y nunca oculto daños. Lo que ves es lo que hay.",
    ],
    founderName: "Melanie Solberg",
    founderRole: "Fundadora",
    photoAlt: "Melanie Solberg, fundadora de Eiendomly",
    replyNote: "Respondo a los correos en 24 horas en días laborables.",
  },
  honesty: {
    eyebrow: "Fotos honestas",
    heading: "Qué cambiamos y qué dejamos como está",
    items: [
      {
        title: "Mejora de fotos",
        body: "Luz, color, nitidez y líneas torcidas. Se pueden retirar pequeños objetos sueltos. Las vistas, los daños y los elementos fijos de la vivienda se quedan como están.",
      },
      {
        title: "Home staging virtual",
        body: "Muestra una posible forma de amueblar una estancia. Paredes, ventanas, cocina y suelos son como en el original, y recibes la foto original al lado.",
      },
      {
        title: "Impulso de venta",
        body: "Muestra cómo podrían quedar las mejoras propuestas. Las imágenes van etiquetadas como «Ilustración – no realizado».",
      },
      { title: "Airbnb", body: "Solo ajustes naturales. Los huéspedes deben encontrar lo que ven en las fotos." },
    ],
  },
  faq: {
    eyebrow: "Preguntas",
    heading: "Preguntas frecuentes",
    items: [
      {
        q: "¿Cuánto cuesta?",
        a: "La mejora de fotos cuesta 179 € por hasta 40 fotos. El home staging virtual cuesta 109 € por estancia. El impulso de venta cuesta 189 € por estancia, con un máximo de 929 € por toda la vivienda. Todos los precios incluyen IVA.",
      },
      {
        q: "¿Merece la pena?",
        a: "Depende de la propiedad, pero el precio es bajo comparado con lo que está en juego. Ejemplo: si alquilas por 110 € la noche, la mejora de fotos se amortiza en dos noches. Si vendes una vivienda de 375.000 €, la mejora de fotos es menos del 0,05 % del precio.",
      },
      {
        q: "¿Qué importancia tienen las fotos en un anuncio?",
        a: "En la encuesta inmobiliaria de 2025 de FINN, el mayor portal inmobiliario de Noruega, el 58 % de los encuestados eligió las fotos como una de las tres partes más importantes de un anuncio inmobiliario. Nada quedó por encima. [Ver la encuesta (en noruego)](https://www.finn.no/bedriftskunde/aktuelt/finn-eiendom/eiendomsundersokelsen-2025)",
      },
      {
        q: "¿Puedo probarlo gratis primero?",
        a: "Sí. Elige «Foto de prueba gratis» en el formulario y envía una foto. La recibes mejorada en 24 horas en días laborables, sin compromiso. Una foto por cliente.",
      },
      { q: "¿Necesito fotos nuevas?", a: "No. Envía las fotos que tengas, también las hechas con el móvil." },
      {
        q: "¿Cuándo recibo las fotos?",
        a: "La mejora de fotos se entrega en 24 horas. Para el home staging virtual y el impulso de venta, confirmamos el plazo de entrega cuando hayamos visto las fotos.",
      },
      {
        q: "¿Qué es el home staging virtual?",
        a: "Amueblamos digitalmente una estancia en una foto inmobiliaria, en el estilo que elijas. La imagen va etiquetada como «Home staging virtual – ilustración. Muebles no incluidos.» y recibes el original al lado.",
      },
      {
        q: "¿Puedo usar las fotos en Airbnb?",
        a: "Sí, la mejora de fotos sirve para Airbnb. Solo hacemos ajustes naturales, sin añadir muebles ni texto. El home staging virtual es para venta y alquiler de larga duración.",
      },
      {
        q: "¿De quién son las fotos?",
        a: "Confirmas que tienes derecho a enviarnos las fotos. Recibes todos los derechos para usar el resultado.",
      },
      {
        q: "¿Qué incluye un plan mensual?",
        a: "El Plan Agente (929 € al mes) incluye la mejora de fotos para hasta 8 propiedades y el home staging virtual de 3 estancias. El Plan Gestor (459 € al mes) incluye la mejora de fotos para hasta 4 unidades.",
      },
      {
        q: "¿El impulso de venta aumenta el valor de una vivienda?",
        a: "No podemos prometerlo. Ves posibles mejoras y lo que cuestan. Cualquier aumento de valor lo valora un agente inmobiliario o un tasador.",
      },
      {
        q: "¿Y si no quedo satisfecho?",
        a: "Avísanos en los siete días siguientes a la entrega. Tienes una ronda de ajustes gratis. Si sigues sin estar satisfecho, te devolvemos el 50 % del precio.",
      },
      {
        q: "¿Cuándo pago?",
        a: "Recibes una factura por correo después de la entrega. Los planes mensuales se facturan a principios de mes.",
      },
      {
        q: "¿Podéis venir a hacer las fotos?",
        a: "Sí, en dos zonas: la Costa del Sol (de Málaga a Marbella) y Vestfold y Grenland, en Noruega (de Tønsberg a Langesund). Allí ofrecemos fotografía inmobiliaria y visitas virtuales 360° interactivas con cita previa. El precio depende del tamaño y la ubicación de la vivienda y de los servicios que necesites. [Pide un presupuesto sin compromiso](/es/pedido?service=photography)",
      },
    ],
  },
  finalCta: {
    eyebrow: "Pedido",
    heading: "Envíanos tus fotos",
    subline: "Elige un servicio y añade un enlace, o empieza con una foto de prueba gratis. Te respondemos en 24 horas en días laborables.",
    ctaPrimary: "Enviar pedido",
    form: {
      fields: {
        name: "Nombre",
        email: "Correo electrónico",
        customerType: "¿Quién hace el pedido?",
        service: "Elige un servicio",
        photosLink: "Enlace a las fotos o al anuncio",
        photosLinkHelp: "Por ejemplo, Google Drive, Dropbox o WeTransfer. Comprueba que el enlace se abre.",
        message: "Comentario (opcional)",
        rights: "Confirmo que tengo derecho a usar las fotos y a enviarlas a Eiendomly para su edición.",
        marketing:
          "Obtengo un 10 % de descuento y acepto que Eiendomly use las fotos de antes y después en su propio marketing, sin la dirección ni datos personales.",
        withdrawal:
          "Pido que el trabajo empiece de inmediato y entiendo que el derecho de desistimiento de 14 días termina cuando se entregan las fotos. Si desisto antes de la entrega, pago el trabajo ya realizado.",
        photographyMessage: "Sobre la vivienda: dirección o zona, tamaño y fecha preferida",
        photographyHelp: "Cuéntanos brevemente qué necesitas: fotos, visita virtual 360° o ambas. Recibirás un presupuesto sin compromiso.",
      },
      privateCustomerTypes: ["Propietario particular", "Anfitrión de Airbnb", "Vendedor de vivienda", "Propietario de cabaña"],
      selectPlaceholder: "Elige …",
      customerTypes: [
        "Propietario particular",
        "Anfitrión de Airbnb",
        "Vendedor de vivienda",
        "Agente inmobiliario",
        "Gestor de alquileres",
        "Propietario de cabaña",
        "Hotel",
      ],
      serviceOptions: [
        { key: "freeSample", label: "Foto de prueba gratis (1 foto)" },
        { key: "photoBoost", label: "Mejora de fotos" },
        { key: "virtualStaging", label: "Home staging virtual" },
        { key: "saleBoost", label: "Impulso de venta" },
        { key: "photography", label: "Fotografía inmobiliaria y visita 360° (pedir presupuesto)" },
        { key: "brokerPlan", label: "Plan Agente – 929 € al mes" },
        { key: "managerPlan", label: "Plan Gestor – 459 € al mes" },
        { key: "unsure", label: "No lo tengo claro" },
      ],
      submit: "Enviar pedido",
      errorMessage: "Algo ha fallado. Inténtalo de nuevo o escríbenos a",
      privacyNote: "Usamos tus datos para responderte, prestar el servicio y enviarte la factura.",
      trustNote: "Pagas solo después de la entrega. Una ronda de ajustes gratis. ¿Sigues sin estar satisfecho? Te devolvemos el 50 %.",
      privacyLink: "Leer sobre privacidad",
    },
  },
  servicePages: {
    photoBoost: {
      eyebrow: "Mejora de fotos",
      heading: "Mejora de fotos para Idealista, Airbnb y Booking.com",
      intro: "Hasta 40 fotos mejoradas por 179 €, entregadas en 24 horas. Envía las fotos que tengas, también las hechas con el móvil.",
      comparison: {
        beforeLabel: "Foto original",
        afterLabel: "Tras la mejora de fotos",
        beforeAlt: "Foto original de un salón, antes de la mejora de fotos",
        afterAlt: "El mismo salón tras la mejora de fotos, con la luz, el color y la nitidez ajustados",
        caption: "Luz, color y líneas ajustados. Pequeños objetos sueltos retirados.",
        hint: "Arrastra para comparar.",
      },
      sections: [
        {
          heading: "Qué recibes",
          blocks: [
            {
              type: "list",
              items: [
                "Hasta 40 fotos con mejor luz, color y nitidez.",
                "Líneas rectas y pequeños objetos sueltos retirados.",
                "Elegimos la mejor foto para la portada.",
                "Tres propuestas de título para el anuncio.",
                "Todas las fotos mediante un enlace en 24 horas.",
              ],
            },
            { type: "cta" },
          ],
        },
        {
          heading: "Lo que significa en dinero",
          blocks: [
            { type: "p", text: "La mejora de fotos cuesta lo mismo sea lo que sea lo que alquiles o vendas. Tres ejemplos:" },
            {
              type: "list",
              items: [
                "Alquiler de corta duración: si alquilas por 110 € la noche, la mejora de fotos se amortiza en dos noches.",
                "Alquiler de larga duración: a 1.400 € al mes, un solo mes vacío cuesta casi ocho veces más que la mejora de fotos.",
                "Venta: en una vivienda de 375.000 €, la mejora de fotos es menos del 0,05 % del precio.",
              ],
            },
          ],
        },
        {
          heading: "Fotos para Airbnb",
          blocks: [
            {
              type: "p",
              text: "Solo ajustes naturales. Los muebles, las vistas y las instalaciones deben coincidir con lo que encuentran los huéspedes, y nunca añadimos texto a las fotos.",
            },
          ],
        },
        {
          heading: "Fotos para la web de un hotel",
          blocks: [
            {
              type: "p",
              text: "También dejamos listas fotos de habitaciones, zonas comunes y exteriores para la web del propio hotel. En una encuesta de Expedia Group, el 36 % de los viajeros dijo que usa las fotos y descripciones de la web del propio hotel para decidir si el alojamiento le encaja. [Hotels.com, Unpack ’24 (en inglés)](https://partner.expediagroup.com/en-us/resources/blog/unpack-2024-hotel-trends)",
            },
          ],
        },
      ],
      links: [
        { text: "¿Tienes estancias vacías?", label: "Ver home staging virtual", href: "/es/home-staging-virtual" },
        { text: "¿Tienes varias propiedades?", label: "Ver planes mensuales", href: "/es#avtaler" },
      ],
      priceHeading: "Precio",
      price: "179 €",
      priceNote: "Hasta 40 fotos. Entrega en 24 horas.",
      sample: { text: "¿No lo tienes claro? Envía antes una foto.", label: "Pide una foto de prueba gratis" },
      cta: "Pedir mejora de fotos",
    },
    virtualStaging: {
      eyebrow: "Home staging virtual",
      heading: "Home staging virtual para venta y alquiler de larga duración",
      intro: "Muestra en qué se puede convertir una estancia vacía, por 109 € por estancia. Tú eliges el estilo y nosotros amueblamos la estancia en la foto.",
      comparison: {
        beforeLabel: "Foto original",
        afterLabel: "Home staging virtual – ilustración",
        beforeAlt: "Foto original de un salón vacío con grandes ventanales",
        afterAlt: "El mismo salón amueblado digitalmente con sofá, mesa y plantas – home staging virtual, ilustración",
        caption: "Paredes, suelos y ventanas son como en el original.",
        hint: "Arrastra para comparar.",
      },
      sections: [
        {
          heading: "¿Por qué amueblar digitalmente?",
          blocks: [
            {
              type: "p",
              text: "Cuesta imaginarse una estancia vacía. Una vez amueblada, compradores e inquilinos ven cómo se puede usar. Paredes, suelos, ventanas y cocina son como en el original.",
            },
          ],
        },
        {
          heading: "Lo que ahorras",
          blocks: [
            {
              type: "p",
              text: "Ejemplo: un salón y dos dormitorios en un piso de tres habitaciones cuestan 327 € en digital. Con dos estilistas noruegas, el home staging físico de un piso de tres habitaciones empieza en aprox. 1.580 € y 2.200 €.",
            },
            {
              type: "table",
              caption: "Amueblado digital en Eiendomly comparado con los precios de partida publicados del home staging físico completo",
              head: ["Piso", "Eiendomly", "Bolig Interiør", "Main Boligstyling", "Ahorras"],
              rows: [
                ["2 habitaciones", "218 €", "Desde aprox. 1.210 €", "Desde aprox. 1.640 €", "992–1.422 €"],
                ["3 habitaciones", "327 €", "Desde aprox. 1.580 €", "Desde aprox. 2.200 €", "1.253–1.873 €"],
                ["4 habitaciones", "436 €", "Desde aprox. 1.770 €", "Desde aprox. 2.600 €", "1.334–2.164 €"],
              ],
            },
            {
              type: "note",
              text: "El precio de Eiendomly incluye el salón y todos los dormitorios. El home staging físico incluye transporte y alquiler de muebles. Los precios de las estilistas incluyen IVA y están convertidos de coronas noruegas a aprox. 10,7 NOK/EUR. Listas de precios consultadas el 19 de noviembre de 2026: [Bolig Interiør](https://www.bolig-interior.no/priser) · [Main Boligstyling](https://www.mainboligstyling.no/priser-boligstyling/)",
            },
          ],
        },
        {
          heading: "Qué recibes",
          blocks: [
            {
              type: "list",
              items: [
                "La estancia amueblada en el estilo que elijas.",
                "La imagen etiquetada como «Home staging virtual – ilustración. Muebles no incluidos.»",
                "La foto original al lado.",
              ],
            },
            { type: "p", text: "Confirmamos el plazo de entrega cuando hayamos visto las fotos." },
            { type: "cta" },
          ],
        },
        {
          heading: "¿Alquilas en Airbnb?",
          blocks: [
            {
              type: "p",
              text: "El home staging virtual es para venta y alquiler de larga duración. Para Airbnb recomendamos la [mejora de fotos](/es/mejora-de-fotos), con ajustes naturales de las estancias tal como las encontrarán los huéspedes.",
            },
          ],
        },
      ],
      links: [],
      priceHeading: "Precio",
      price: "109 €",
      priceNote: "Por estancia. Confirmamos el plazo de entrega cuando hayamos visto las fotos.",
      cta: "Pedir home staging virtual",
    },
    saleBoost: {
      eyebrow: "Impulso de venta",
      heading: "Impulso de venta: ilustraciones y plan de mejoras antes de vender",
      intro:
        "Descubre qué pueden aportar la pintura, unos frentes de cocina nuevos o un suelo nuevo antes de vender. Tú eliges las estancias y recibes una ilustración de antes y después y una lista de la compra con precios. 189 € por estancia.",
      sections: [
        {
          heading: "¿Para quién es?",
          blocks: [
            {
              type: "p",
              text: "Agentes inmobiliarios y personas que venden su propia vivienda. Sobre todo viviendas antiguas, viviendas vacías y viviendas que llevan tiempo a la venta.",
            },
          ],
        },
        {
          heading: "Lo que significa en dinero",
          blocks: [
            {
              type: "p",
              text: "Ejemplo: una cocina y un baño cuestan 378 €. En una vivienda de 280.000 €, es el 0,13 % del precio. La lista de la compra muestra qué mejoras merece la pena hacer antes de vender y cuánto cuestan.",
            },
            {
              type: "case",
              heading: "De una venta en Noruega: decoración por 200 coronas",
              text: "Los vendedores colgaron unas cortinas claras que ya tenían, movieron muebles, pidieron lámparas prestadas y compraron flores. El piso estaba tasado en 2,6 millones de coronas y se vendió por 2,85 millones tras una sola visita. [Lee la historia en Bergens Tidende (2015, en noruego)](https://www.bt.no/husoghjem/bolig/i/Vbbpw3/stylingbudsjett-200-kroner-sjekk-hvordan-vi-fikset-leiligheten-foer-visning)",
            },
            {
              type: "note",
              text: "Las cifras se refieren a esta venta. Nadie sabe cuánto influyó la decoración en las ofertas.",
            },
          ],
        },
        {
          heading: "Precio y qué recibes",
          blocks: [
            {
              type: "p",
              text: "189 € por estancia. Tú eliges las estancias, por ejemplo cocina, baño y salón. Toda la vivienda cuesta como máximo 929 €, tenga las estancias que tenga.",
            },
            {
              type: "list",
              items: [
                "Una ilustración de antes y después, etiquetada como «Ilustración – no realizado».",
                "Una lista de la compra con productos, precios y enlaces.",
                "Un presupuesto estimado, y qué puedes hacer tú y qué requiere un profesional.",
                "Mejoras dentro del presupuesto que elijas, por ejemplo como máximo 2.300 € para un baño.",
              ],
            },
            {
              type: "p",
              text: "Cualquier aumento de valor lo valora un agente inmobiliario o un tasador. Confirmamos el plazo de entrega cuando hayamos visto las fotos.",
            },
            { type: "cta" },
          ],
        },
      ],
      links: [
        { text: "¿Prefieres amueblar una estancia vacía?", label: "Ver home staging virtual", href: "/es/home-staging-virtual" },
      ],
      priceHeading: "Precio",
      price: "189 €",
      priceNote: "Por estancia. Máx. 929 € por toda la vivienda.",
      cta: "Pedir impulso de venta",
    },
    photography: {
      eyebrow: "Fotografía inmobiliaria y visitas 360°",
      heading: "Fotografía inmobiliaria y visitas virtuales 360°",
      intro:
        "Ofrece a los interesados una idea clara de la vivienda antes de que vengan a verla. Ofrezco fotografía inmobiliaria y visitas virtuales 360° interactivas para agencias inmobiliarias y propietarios particulares, para venta y alquiler.",
      sections: [
        {
          heading: "Qué recibes",
          blocks: [
            {
              type: "list",
              items: [
                "Fotos de la vivienda hechas en persona, de las estancias y la zona exterior.",
                "Una visita virtual 360° interactiva para recorrer la vivienda desde la propia pantalla.",
                "Fotos y visita que puedes usar en tu anuncio de venta o alquiler y en tu propia web.",
              ],
            },
            { type: "cta" },
          ],
        },
        {
          heading: "Zonas",
          blocks: [
            {
              type: "list",
              items: [
                "Costa del Sol – de Málaga a Marbella.",
                "Vestfold y Grenland, Noruega – de Tønsberg a Langesund, incluidos Sandefjord, Larvik, Skien y Porsgrunn.",
              ],
            },
            { type: "p", text: "La fotografía se ofrece con cita previa en ambas zonas. Escríbenos para pedir un presupuesto y fechas disponibles." },
          ],
        },
        {
          heading: "Precio y reserva",
          blocks: [
            {
              type: "p",
              text: "El precio depende del tamaño y la ubicación de la vivienda y de los servicios que necesites. Escríbenos para pedir un presupuesto sin compromiso.",
            },
            { type: "p", text: "Para agencias inmobiliarias y propietarios con varias viviendas, ofrezco acuerdos de colaboración." },
            { type: "cta" },
          ],
        },
      ],
      links: [
        { text: "¿Ya tienes fotos?", label: "Ver mejora de fotos", href: "/es/mejora-de-fotos" },
        { text: "¿Estancias vacías?", label: "Ver home staging virtual", href: "/es/home-staging-virtual" },
      ],
      priceHeading: "Precio",
      price: "A consultar",
      priceNote: "Depende del tamaño y la ubicación de la vivienda y de los servicios que necesites. Acuerdos de colaboración para agencias y propietarios con varias viviendas.",
      quote: true,
      cta: "Pedir presupuesto",
    },
  },
  orderPage: {
    eyebrow: "Pedido",
    heading: "Pide la mejora de fotos, el home staging virtual o el impulso de venta",
    intro: "Elige un servicio y añade un enlace a tus fotos. Te respondemos en 24 horas en días laborables.",
  },
  thanks: {
    eyebrow: "Recibido",
    heading: "¡Gracias!",
    intro: "Te responderemos por correo en 24 horas en días laborables.",
    back: "Volver a la página de inicio",
  },
  notFound: {
    eyebrow: "404",
    heading: "Página no encontrada.",
    intro: "La página que buscas no existe o se ha movido.",
    back: "Volver a la página de inicio",
  },
  legal: {
    privacy: {
      eyebrow: "Privacidad",
      heading: "Privacidad",
      updated: "Última actualización: noviembre de 2026",
      intro:
        "Protegemos tu privacidad. Los datos que nos das solo se usan para prestar el servicio que pides: nunca los vendemos ni los compartimos con otros. A continuación puedes leer qué recogemos, por qué y qué derechos tienes.",
      sections: [
        {
          heading: "No compartimos tus datos",
          body: "Tu nombre, tu correo, tus fotos y todo lo demás que nos envíes se quedan en Eiendomly. Nunca vendemos, alquilamos ni compartimos tus datos con otros. Los únicos que los tratan son los proveedores técnicos que gestionan nuestro formulario y nuestro correo, y lo hacen exclusivamente por encargo nuestro.",
        },
        {
          heading: "Qué recogemos",
          body: "Cuando rellenas el formulario de pedido, guardamos tu nombre, tu correo, el tipo de cliente, el servicio solicitado, un enlace a tus fotos, el comentario si lo hay y si das tu consentimiento para el uso en marketing de las fotos de antes y después.",
        },
        {
          heading: "Por qué lo recogemos",
          body: "Los datos se usan para prestar el servicio que pides, responder a tu consulta y enviarte una factura. El consentimiento para marketing solo se usa si has marcado esa casilla.",
        },
        {
          heading: "Cuánto tiempo los guardamos",
          body: "Guardamos los datos del pedido el tiempo necesario para la entrega y la contabilidad, normalmente hasta 5 años según la normativa contable noruega.",
        },
        {
          heading: "Encargados del tratamiento",
          body: "El formulario funciona en Netlify (Netlify Forms), que recibe y guarda los envíos por encargo nuestro. También usamos un servicio de correo electrónico. Las herramientas de analítica solo se usan si las has aceptado en la configuración de cookies.",
        },
        {
          heading: "Tus derechos",
          body: "Puedes solicitar en cualquier momento el acceso, la rectificación o la supresión de tus datos escribiéndonos por correo. También puedes presentar una reclamación ante la Autoridad Noruega de Protección de Datos (Datatilsynet).",
        },
      ],
    },
    terms: {
      eyebrow: "Condiciones",
      heading: "Condiciones",
      updated: "Última actualización: noviembre de 2026",
      intro: "Estas condiciones se aplican cuando pides un servicio a Eiendomly.",
      sections: [
        {
          heading: "Derechos sobre las fotos",
          body: "Al hacer un pedido, confirmas que tienes derecho a usar las fotos que envías y que podemos editarlas para ti.",
        },
        {
          heading: "Derecho a usar el resultado",
          body: "Recibes todos los derechos para usar las fotos mejoradas y los informes que entreguemos.",
        },
        {
          heading: "Etiquetado",
          body: "Las fotos amuebladas digitalmente y las ilustraciones del impulso de venta siempre van claramente etiquetadas, para que no haya dudas sobre qué es real y qué es una ilustración.",
        },
        {
          heading: "Tu responsabilidad",
          body: "Eres responsable de cómo y dónde se publican las fotos, y de que la publicación cumpla las normas aplicables, como las directrices de Airbnb.",
        },
        {
          heading: "Derecho de desistimiento para particulares",
          body: "Si haces el pedido como particular, tienes un derecho de desistimiento de 14 días según la ley noruega de desistimiento (angrerettloven). Si nos pides que empecemos de inmediato y confirmas en el formulario de pedido que el derecho termina cuando se entregan las fotos, no puedes desistir después de la entrega. Si desistes antes de la entrega, pagas la parte del trabajo ya realizada. Para desistir, escribe a kontakt@eiendomly.no. Las empresas no tienen derecho de desistimiento.",
        },
        {
          heading: "Planes mensuales",
          body: "El Plan Agente y el Plan Gestor tienen una permanencia de 3 meses y después 1 mes de preaviso. Los planes se facturan a principios de cada mes. Los trabajos no usados durante el mes no se acumulan. Cada mejora de fotos adicional fuera del plan cuesta 139 €.",
        },
        { heading: "Pago", body: "Recibes una factura por correo después de la entrega, con vencimiento a 14 días." },
        { heading: "Si no quedas satisfecho", body: "Si no quedas satisfecho con la entrega, tienes una revisión gratis en la que ajustamos las fotos a tu gusto. Si después de la revisión sigues sin estar satisfecho, te devolvemos el 50 % del precio. El resto cubre el trabajo ya realizado. Avísanos en los 7 días siguientes a la entrega." },
        {
          heading: "Fotografía inmobiliaria y visitas 360°",
          body: "El precio, la fecha, la entrega y una posible cancelación se acuerdan en el presupuesto que recibes antes del trabajo. El presupuesto se aplica junto con estas condiciones.",
        },
        { heading: "Ley aplicable", body: "Estas condiciones se rigen por la ley noruega." },
      ],
    },
    cookies: {
      eyebrow: "Cookies",
      heading: "Cookies",
      updated: "Última actualización: noviembre de 2026",
      intro: "Protegemos tu privacidad. Solo usamos cookies de analítica y marketing con tu consentimiento, no compartimos tus datos con otros y puedes cambiar tu elección en cualquier momento.",
      sections: [
        {
          heading: "Necesarias",
          body: "Unas pocas cookies técnicas son necesarias para que la web funcione y no requieren consentimiento.",
        },
        {
          heading: "Analítica y marketing",
          body: "Google Analytics (mediante Google Tag Manager) y Meta Pixel solo se cargan si lo has aceptado en el aviso de consentimiento. La etiqueta de Google Ads usa el modo de consentimiento de Google: sin consentimiento no se guardan cookies y Google solo recibe señales anónimas, como que se ha enviado un pedido. Las cookies publicitarias solo se usan cuando aceptas el marketing.",
        },
        {
          heading: "Cambiar el consentimiento",
          body: "Puedes cambiar tu consentimiento en cualquier momento con el enlace «Cambiar consentimiento» del pie de página.",
        },
      ],
    },
  },
  consent: {
    message: "Protegemos tu privacidad y nunca compartimos tus datos con otros. Las cookies de analítica y marketing solo se usan si las aceptas.",
    acceptAll: "Aceptar todas",
    rejectAll: "Rechazar todas",
    settings: "Configuración",
    save: "Guardar selección",
    analytics: "Analítica",
    marketing: "Marketing",
    changeConsent: "Cambiar consentimiento",
  },
  footer: {
    tagline: "Mejores fotos inmobiliarias para vender y alquilar.",
    linksHeading: "Web",
    legalHeading: "Legal",
    contactHeading: "Contacto",
    languageHeading: "Idioma",
    rights: "Eiendomly. Todos los derechos reservados.",
    legalName: "Eiendomly Solberg",
    replyNote: "Respuesta en 24 horas en días laborables.",
  },
};
