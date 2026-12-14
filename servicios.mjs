export const origin = "https://srm.continuousdisintegration.com";
export const services = [
  {
    slug: "automatizacion-whatsapp",
    title: "Automatización de WhatsApp y citas en Galicia",
    label: "WhatsApp y reservas",
    heading: "Reservas y cambios de cita por WhatsApp",
    description:
      "Conecta WhatsApp con la agenda de tu negocio. Confirma citas, gestiona cambios de hora y ofrece huecos a tu lista de espera en Ourense y Galicia.",
    intro:
      "Si una cancelación te obliga a escribir a cinco personas, el problema empieza después del primer mensaje. Puedo conectar WhatsApp con tu agenda para que el hueco vuelva a estar disponible y se reserve una sola vez.",
    example: "Una baja a las seis",
    context:
      "Imagina una peluquería de Ourense con una hora libre esta tarde. Hay dos clientes que han pedido adelantar su cita. Uno necesita 30 minutos y el otro, 75.",
    rows: [
      [
        "Cancelación",
        "La agenda libera 60 minutos con la persona que iba a atender la cita.",
      ],
      [
        "Lista de espera",
        "Solo se ofrece la hora a quien pidió un aviso y tiene un servicio que cabe en ese tiempo.",
      ],
      [
        "Confirmación",
        "Antes de mover la cita, el sistema vuelve a comprobar el hueco. Si ya está ocupado, conserva la reserva original.",
      ],
    ],
    question: "¿Hace falta cambiar de agenda?",
    answer:
      "Primero compruebo si tu programa permite consultar y modificar reservas. Si solo deja leerlas, podemos preparar la respuesta por WhatsApp y dejar que recepción confirme el cambio. Así evitamos mantener dos calendarios.",
    test: "Revisamos una semana de cancelaciones, cuántas horas se volvieron a ocupar y cuántos mensajes necesitaste para cubrirlas. Con esas cifras elegimos qué paso probar primero.",
    related: [6, 2],
  },
  {
    slug: "diseno-web-seo-local",
    title: "Diseño web y SEO local en Ourense y Galicia",
    label: "Diseño web y SEO local",
    heading: "Diseño web y SEO local en Ourense",
    description:
      "Desarrollo webs para negocios de Ourense y Galicia. Reviso las búsquedas que atraen clientes y el recorrido hasta la llamada o la solicitud de presupuesto.",
    intro:
      "Alguien que busca un taller de carpintería quiere saber si trabajas en su zona, ver un acabado parecido al suyo y pedir precio desde el móvil. Diseño la web alrededor de esas decisiones.",
    example: "De la búsqueda al presupuesto",
    context:
      "Pensemos en una carpintería de aluminio que instala ventanas en el Baixo Miño. Una persona busca quién puede cambiar las ventanas de su piso en Tomiño.",
    rows: [
      [
        "Búsqueda",
        "Una página explica qué ventanas instala el taller, dónde se desplaza y qué influye en el precio.",
      ],
      [
        "Elección",
        "Fotos de trabajos reales permiten comparar aperturas, acabados y tipos de aislamiento.",
      ],
      [
        "Consulta",
        "Desde el modelo elegido se puede adjuntar una foto y enviar las medidas aproximadas para una primera valoración.",
      ],
    ],
    question: "¿Y si ya tengo una web?",
    answer:
      "Puedo revisar la actual. Compruebo qué páginas aparecen en Google, si los enlaces de llamada funcionan y qué ocurre al enviar una solicitud desde un móvil. Si el problema es un formulario, podemos empezar por ahí.",
    test: "Para distinguir una visita de una oportunidad comercial, comparamos las consultas de Search Console con las solicitudes recibidas y los presupuestos que llegan a enviarse.",
    related: [2, 5],
  },
  {
    slug: "crm-a-medida",
    title: "CRM a medida para pymes en Galicia",
    label: "CRM a medida",
    heading: "Un CRM para seguir cada presupuesto",
    description:
      "Organiza clientes, llamadas y presupuestos en un CRM a medida para tu pyme en Galicia. Conecta tus hojas de cálculo, correo y herramientas de ventas.",
    intro:
      "Una petición llega por teléfono, el presupuesto sale por correo y el cambio de medidas acaba en WhatsApp. Puedo reunir esa información en una ficha para que el equipo sepa qué falta y a quién le toca responder.",
    example: "Una reforma con dos versiones",
    context:
      "Un cliente pide precio para una encimera y después cambia el material. Al abrir la ficha, la persona que atiende la llamada necesita saber qué versión sigue vigente.",
    rows: [
      [
        "Solicitud",
        "Se guardan la referencia de la obra, las medidas y la fecha prevista.",
      ],
      [
        "Revisión",
        "La segunda oferta conserva el historial y señala el cambio de material. La primera queda archivada.",
      ],
      [
        "Seguimiento",
        "Si el cliente pide que le llamen el viernes, la tarea queda asignada a una persona con el presupuesto correcto.",
      ],
    ],
    question: "¿Cuándo basta con una hoja de cálculo?",
    answer:
      "Si una sola persona gestiona pocas ofertas, añadir una columna de próxima acción y una fecha puede bastar. Un CRM empieza a aportar valor cuando varias personas atienden al mismo cliente, hay propuestas que se pisan o necesitas consultar el historial desde el móvil.",
    test: "Podemos empezar con diez presupuestos sin datos personales. Contamos cuántos tienen una versión clara, una persona responsable y una fecha de seguimiento. Después decidimos si adaptar tu herramienta o desarrollar una nueva.",
    related: [6, 4],
  },
  {
    slug: "pedidos-online-hosteleria",
    title: "Pedidos online y carta QR para hostelería en Galicia",
    label: "Carta QR y pedidos online",
    heading: "Pedidos para recoger sin saturar la cocina",
    description:
      "Carta QR y pedidos online para bares, restaurantes y obradores de Galicia. Controla horarios de recogida, platos agotados y encargos por turno.",
    intro:
      "Recibir más encargos a la misma hora puede alargar la cola del mostrador. Puedo adaptar la carta y los pedidos online al ritmo de tu cocina, con límites por franja y tiempos distintos para cada producto.",
    example: "El turno del viernes",
    context:
      "Un local prepara seis pedidos cada cuarto de hora. A las 21:00 ya tiene cinco encargos por internet y acaba de entrar otro por teléfono.",
    rows: [
      [
        "Mostrador",
        "El personal anota el encargo telefónico en la misma lista que los pedidos web.",
      ],
      [
        "Carta",
        "La franja de las 21:00 se completa. El siguiente cliente ve la primera hora disponible antes de confirmar.",
      ],
      [
        "Cocina",
        "Los pedidos aparecen por hora de recogida con cantidades, cambios y estado de preparación.",
      ],
    ],
    question: "¿Los clientes tienen que instalar una aplicación?",
    answer:
      "La carta puede abrirse en el navegador desde un enlace o un código QR. Si solo necesitas organizar recogidas, podemos mantener el pago en el local y añadir el cobro online más adelante.",
    test: "Elegimos un turno con bastante actividad. Medimos el tiempo de espera al recoger, cuántas veces hay que llamar para aclarar un pedido y qué productos se agotan antes de cerrar.",
    related: [0, 1],
  },
  {
    slug: "automatizacion-albaranes",
    title: "Automatización de albaranes y facturas en Galicia",
    label: "Albaranes y facturas",
    heading: "Albaranes de PDF a Excel o a tu ERP",
    description:
      "Automatiza la lectura de albaranes y facturas en PDF. Compara cantidades con pedidos, revisa diferencias y calcula las horas que podrías ahorrar al mes.",
    intro:
      "Si administración vuelve a escribir lo que ya figura en un PDF, puedo preparar una importación para que el equipo se concentre en revisar las diferencias. Los documentos dudosos se quedan pendientes de aprobación.",
    example: "Una entrega incompleta",
    context:
      "Un distribuidor pide 100 unidades de una referencia. El albarán de hoy incluye 80 y el proveedor enviará las demás la próxima semana.",
    rows: [
      [
        "Lectura",
        "Se extraen proveedor, número de albarán, referencia, cantidad y unidad de medida.",
      ],
      [
        "Comparación",
        "La entrada propone registrar 80 unidades y mantener 20 pendientes. Si la referencia no coincide, pide revisión.",
      ],
      [
        "Exportación",
        "Tras la validación se genera el fichero de importación. Si vuelve a entrar el mismo albarán, se señala como posible duplicado.",
      ],
    ],
    question: "¿Qué pasa con los documentos escaneados?",
    answer:
      "La calidad de la imagen y la variedad de formatos cambian el resultado. Probaría primero con ejemplos anonimizados de tus proveedores, incluidos documentos torcidos o con varias páginas. Comprobaríamos los errores por campo antes de conectar nada al programa de gestión.",
    test: "Para la primera prueba basta con conocer el volumen mensual, el tiempo de registro y el formato que admite tu ERP. En la llamada inicial no necesito facturas reales.",
    related: [5, 2],
    calculator: true,
  },
  {
    slug: "software-a-medida",
    title: "Desarrollo de software a medida en Ourense y Galicia",
    label: "Software a medida",
    heading: "Herramientas internas para talleres y pymes",
    description:
      "Desarrollo software a medida en Ourense y Galicia. Prueba una herramienta para gestionar órdenes de trabajo, planos y pedidos antes de ampliar el proyecto.",
    intro:
      "Desarrollo herramientas internas para equipos que reparten el trabajo entre varias hojas, carpetas y conversaciones. Empiezo por una tarea completa que puedas probar con las personas que la hacen cada día.",
    example: "Qué plano llega al taller",
    context:
      "En una carpintería se modifica el ancho de una pieza después de presupuestarla. El cambio tiene que llegar a quien corta la madera antes de iniciar la fabricación.",
    rows: [
      [
        "Oficina",
        "Se adjunta la revisión del plano a la orden de trabajo y se indica qué medida ha cambiado.",
      ],
      [
        "Taller",
        "Al abrir la orden desde el móvil aparece la versión aprobada. Las anteriores quedan disponibles en el historial.",
      ],
      [
        "Entrega",
        "El equipo marca las piezas terminadas y anota si falta alguna para completar el pedido.",
      ],
    ],
    question: "¿Cómo se presupuesta una herramienta interna?",
    answer:
      "El alcance depende de quién la usa, qué información necesita y con qué programas debe comunicarse. Antes de presupuestar una integración reviso si el programa admite una API, una importación de ficheros o solo trabajo manual.",
    test: "Elegimos una orden de trabajo ficticia y acordamos cómo comprobar que el cambio llega al taller. Primero se prueba ese recorrido. El inventario, las compras o la facturación pueden esperar a que sepamos qué aporta.",
    related: [4, 2],
  },
  {
    slug: "automatizacion-llamadas",
    title: "Automatización de llamadas para pymes en Galicia",
    label: "Telefonía y llamadas perdidas",
    heading: "Qué llamadas quedan por devolver",
    description:
      "Conecta tu centralita con el CRM y organiza las llamadas perdidas. Asigna devoluciones de llamada y consulta el historial de atención de tu negocio en Galicia.",
    intro:
      "Si el teléfono suena mientras atiendes a un cliente, quien queda libre después necesita saber si alguien ya devolvió la llamada. Puedo conectar la centralita con una lista compartida o con tu CRM.",
    example: "Tres llamadas de un mismo número",
    context:
      "En un taller llaman tres veces durante la mañana desde el mismo teléfono. Dos personas se turnan para atender las consultas.",
    rows: [
      [
        "Entrada",
        "Se agrupan los intentos del mismo número en una tarea y se conserva la hora de cada llamada.",
      ],
      [
        "Devolución",
        "Una persona se asigna la tarea. Si la llamada se atiende por otra vía, el equipo puede cerrarla.",
      ],
      [
        "Resultado",
        "Queda anotado si se ha pedido presupuesto, reservado una cita o acordado volver a llamar.",
      ],
    ],
    question: "¿Se puede hacer con el número actual?",
    answer:
      "Depende del operador y de la centralita. Compruebo si pueden notificar llamadas perdidas o exportar el registro. Si usas un móvil sin integración, podemos probar primero una lista compartida de devoluciones.",
    test: "Para valorar el cambio, contamos cuántas llamadas se quedan sin respuesta al final del día y cuánto tarda el equipo en devolverlas. Para esta prueba basta con las horas y los estados de las llamadas.",
    related: [2, 0],
  },
];

const person = {
  "@type": "Person",
  "@id": origin + "/#sergio",
  name: "Sergio Rodríguez Martínez",
  url: origin + "/cv/",
  sameAs: [
    "https://github.com/seryio2004",
    "https://www.linkedin.com/in/sergio-rodr%C3%ADguez-mart%C3%ADnez-08193b3a1/",
  ],
};
const provider = {
  "@type": "Organization",
  "@id": origin + "/#srm",
  name: "SRM Labs",
  url: origin + "/",
  logo: origin + "/assets/srm-labs.png",
  founder: person,
  email: "srm.labs@proton.me",
  telephone: "+34644936402",
  areaServed: "Galicia",
};
export function schema(service) {
  const page = service ? origin + "/" + service.slug + "/" : origin + "/";
  const graph = [
    provider,
    {
      "@type": "WebSite",
      "@id": origin + "/#website",
      url: origin + "/",
      name: "SRM Labs",
      inLanguage: "es",
      publisher: { "@id": provider["@id"] },
    },
  ];
  if (service)
    graph.push(
      {
        "@type": "Service",
        url: page,
        name: service.label,
        description: service.description,
        areaServed: "Galicia",
        provider: { "@id": provider["@id"] },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "SRM Labs",
            item: origin + "/",
          },
          { "@type": "ListItem", position: 2, name: service.label, item: page },
        ],
      },
    );
  return (
    '<script type="application/ld+json">' +
    JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graph,
    }).replaceAll("<", "\\u003c") +
    "</script>"
  );
}
const calculator = `<section class="split"><h2>Calcula el tiempo que podrías ahorrar</h2>
<div><p>Prueba con tus cifras. Incluye la revisión de los datos en el tiempo previsto por documento.</p>
<form id="ahorro"><label>Documentos al mes<input name="volumen" type="number" min="0" max="1000000" required value="120"></label>
<label>Minutos actuales por documento<input name="antes" type="number" min="0" step="any" required value="5"></label>
<label>Minutos previstos con revisión<input name="despues" type="number" min="0" step="any" required value="2"></label>
<output aria-live="polite">6 horas al mes con estas cifras de ejemplo</output></form>
<p>Multiplica el número de documentos por la diferencia de minutos y divide entre 60. Es una estimación que conviene contrastar con una prueba.</p></div></section>
<script src="/assets/ahorro.js" defer></script>`;
export function render(s) {
  const url = origin + "/" + s.slug + "/";
  const chat =
    "https://wa.me/34644936402?text=" +
    encodeURIComponent(
      "Hola, Sergio. Quería consultarte sobre " + s.label + ".",
    );
  return `<!doctype html>
<html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${s.title} | SRM Labs</title>
<meta name="description" content="${s.description}">
<link rel="canonical" href="${url}">
<meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta property="og:title" content="${s.title} | SRM Labs"><meta property="og:description" content="${s.description}">
<meta property="og:image" content="${origin}/assets/srm-labs.png">
<link rel="icon" href="/assets/mark.svg"><link rel="stylesheet" href="/style.css">
${schema(s)}</head>
<body class="detail"><header><a class="brand" href="/"><img src="/assets/mark.svg" width="38" height="38" alt="">SRM Labs</a>
<nav aria-label="Principal"><a href="/#servicios">Servicios</a><a href="/#proyectos">Proyectos</a><a href="/#consulta">Reservar llamada</a></nav></header>
<main><div class="detail-intro"><p class="eyebrow"><a href="/">SRM Labs</a> / ${s.label}</p>
<h1>${s.heading}</h1><p>${s.intro}</p>
<div class="actions"><a class="primary" href="/#consulta">Reservar 15 minutos</a><a href="${chat}">Hablar por WhatsApp</a></div></div>
<section class="split"><div><p class="eyebrow">Ejemplo práctico</p><h2>${s.example}</h2></div>
<div><p>${s.context}</p><dl>${s.rows.map(([stage, action]) => `<div><dt>${stage}</dt><dd>${action}</dd></div>`).join("")}</dl></div></section>
${s.calculator ? calculator : ""}
<section class="split"><h2>${s.question}</h2><div><p>${s.answer}</p><p>${s.test}</p></div></section>
<section class="split"><h2>Cuéntame tu caso</h2><div>
<p>Soy <a href="/#perfil">Sergio Rodríguez Martínez</a>, de Tomiño. Trabajo desde Ourense con empresas de Galicia. Puedes <a href="/#consulta">reservar una llamada de 15 minutos</a> de lunes a viernes de 16:00 a 20:00.</p>
<div class="actions"><a href="tel:+34644936402">+34 644 936 402</a><a href="mailto:srm.labs@proton.me?subject=${encodeURIComponent(s.label)}">srm.labs@proton.me</a></div>
</div></section><section class="split"><h2>Servicios relacionados</h2><div class="more-links">${s.related.map((i) => `<a href="/${services[i].slug}/">${services[i].label}</a>`).join("")}</div></section>
</main></body></html>\n`;
}
