// Todo el texto visible del micrositio vive aquí (luego se mapea a campos de módulos de HubSpot).
// Fuente única v2: contexto/v2/CAMPAÑA DE NAVIDAD 2026.pptx (textos + comentarios del cliente).
// Lo que va entre [corchetes] es contenido pendiente del cliente.

export const content = {
  campaignLink: 'Ver la campaña',
  campaignHref: '#', // [URL de la campaña]
  signText: 'COMEDOR SACIAR',
  fundacionesHref: 'https://abaco.org.co/', // PPT v2 slide 12 (comentario)

  nav: [
    { id: 'inicio', label: 'Inicio', href: '#mapa' },
    { id: 'historias', label: 'Historias', href: '#historias' },
    { id: 'avance', label: 'Avance', href: '#avance' },
    { id: 'fundaciones', label: 'Fundaciones', href: 'https://abaco.org.co/', external: true },
  ],
  ctaBrick: 'Cada Nota es un ladrillo', // PPT v2 slide 12
  menu: 'Menú',
  close: 'Cerrar',

  // PPT v2 slide 2
  home: {
    title: ['Bienvenido a', 'Notas que construyen'],
    lead: 'En donde tus buenos deseos serán más que palabras para convertirse en el comedor y el banco de alimentos de Quibdó, en el Chocó',
    sub: 'Sigue el desarrollo de la reconstrucción del comedor <strong>SACIAR</strong> y la construcción del primer Banco de Alimentos del Chocó',
    start: 'Llévame al recorrido',
  },

  // PPT v2 slide 3
  map: {
    sections: 'Ver secciones',
    backHome: 'Volver a la portada',
    title: 'Cifras a las que nos… ¿acostumbramos?',
    stats: [
      {
        html: '<b>822</b> casos de desnutrición en menores de <b>5 años</b> registrados en el <b>Chocó</b> en <b>2026</b>.',
        source: '(Instituto Nacional de Salud, INS)',
      },
      {
        html: 'El <b>56,8 %</b> de los hogares del Chocó vivió <b>inseguridad alimentaria</b> moderada o grave en 2025.',
        source: '(Departamento Administrativo Nacional de Estadística, DANE)',
      },
    ],
    whoTitle: '¿A quiénes acompañaría el comedor y el banco de alimentos?',
    who: 'Niños, jóvenes, mujeres y ancianos en situación vulnerable en Quibdó.',
    foundationsTitle: 'Fundaciones a las que apoyaremos:',
    foundations: [
      'ABACO (Asociación de Bancos de Alimentos de Colombia)',
      'Fundación SACIAR, gestores del comedor comunal del Chocó.',
    ],
    action: 'Ver avances',
  },

  // Etiquetas de los puntos sobre la casa
  hotspots: {
    plano: { label: 'Plano', section: 'Avance', href: '#avance' },
    ventana: { label: 'Ventana', section: 'Historias', href: '#historias' },
    puerta: { label: 'Puerta', section: 'Fundaciones', href: 'https://abaco.org.co/', external: true },
  },

  // Recorrido: PPT v2 slides 4 a 12
  tour: {
    exit: 'Salir del recorrido',
    prev: 'Anterior',
    next: 'Siguiente',
    stepOf: (a, b) => `${a} / ${b}`,
    steps: [
      {
        id: 'reconstruccion',
        kicker: 'Reconstrucción',
        title: 'Lo primero es la reconstrucción',
        text: 'Del comedor que atiende a más de <strong>200 personas</strong>, y el cual tuvo fallas estructurales en varias áreas como la cocina, el piso, techos y paredes.',
        next: 'Primero el piso',
      },
      {
        id: 'piso',
        kicker: 'El piso',
        text: 'Con cada <strong>Nota que construye</strong> que nos dejes, pondremos de nuevo el suelo bajo nuestros pies y reforzaremos cada viga que sostiene este lugar. Porque cada aporte nos ayuda a reconstruirlo y a seguir adelante.',
        next: 'Luego las paredes',
      },
      {
        id: 'paredes',
        kicker: 'Las paredes',
        text: 'Cada conexión eléctrica y de acueducto que vuelve a su lugar nos acerca a reconstruir lo que tanto significa. Y cada pared que levantamos nos da un nuevo espacio para seguir haciendo lo que nos mueve: trabajar para que a nadie le falte un plato de comida.',
        next: 'Luego el techo',
      },
      {
        id: 'techo',
        kicker: 'El techo',
        text: 'Y, por último, el techo. Cada <strong>Nota que Construye</strong> nos ayudará a poner las tejas que protegerán del sol y la lluvia a las personas que encuentran aquí un plato de comida y una oportunidad para construir un futuro mejor.',
        action: { label: 'Escribe una Nota que construye', href: '#nota' },
      },
      {
        id: 'ninos',
        kicker: 'Niños y jóvenes',
        text: '<strong>Atenderemos a niños y jóvenes de distintas edades.</strong> ¿Sabías que un estudio en dos colegios del Chocó encontró que los niños con malnutrición tenían <strong>1,98 veces</strong> más probabilidades de presentar dificultades en habilidades verbales y cognitivas?',
      },
      {
        id: 'mujeres',
        kicker: 'Mujeres',
        text: '<strong>Atenderemos a mujeres cabeza de hogar y en situación de vulnerabilidad.</strong> ¿Sabías que el <strong>56,8 %</strong> de los hogares del Chocó enfrenta inseguridad alimentaria moderada o grave? Una realidad que queremos ayudar a cambiar, empezando por garantizar el acceso a una alimentación digna.',
      },
      {
        id: 'mayores',
        kicker: 'Personas mayores',
        text: '<strong>Acompañaremos a personas mayores</strong> que enfrentan problemas de salud o tienen menos oportunidades laborales, brindándoles alimentación y apoyo. ¿Sabías que el <strong>43,1 %</strong> de los adultos mayores en Colombia está en riesgo de malnutrición? Queremos que la edad no sea una barrera para vivir con dignidad y bienestar.',
      },
      {
        id: 'avance',
        kicker: 'Avance',
        title: 'Así va el proyecto',
        text: 'A dónde está yendo cada peso donado gracias a tus mensajes.',
      },
    ],
  },

  // PPT v2 slide 12
  avance: {
    goal: 1000,
    initialCount: 347, // valor de demo
    thermo: (n, goal) => `${n.toLocaleString('es-CO')} de ${goal.toLocaleString('es-CO')}`,
    cutoff: '[Fecha de corte]',
    budgetTitle: '¿En qué se gasta la plata?',
    budgetNote: '[Distribución pendiente de cifras reales]',
    budget: [
      { label: 'Suelo', pct: 25 },
      { label: 'Paredes y tuberías', pct: 35 },
      { label: 'Techo', pct: 25 },
      { label: 'Reapertura', pct: 15 },
    ],
    milestonesTitle: 'Hitos de construcción con evidencia',
    milestones: [
      { title: 'Arreglo del suelo', status: '[Pendiente]' },
      { title: 'Arreglo de las paredes y tuberías', status: '[Pendiente]' },
      { title: 'Arreglo del techo', status: '[Pendiente]' },
      { title: 'Reapertura', status: '[Pendiente]' },
    ],
  },

  // Sigue en el menú (PPT v2 slide 12); contenido pendiente
  historias: {
    kicker: 'Ventana',
    title: 'Cinco historias de Quibdó',
    read: 'Leer historia',
    all: 'Todas las historias',
    next: 'Siguiente historia',
    media: '[Retrato o video con subtítulos]',
    portrait: '[Retrato autorizado]',
    items: [1, 2, 3, 4, 5].map((n) => ({
      title: `[Título del relato ${n}]`,
      name: '[Nombre autorizado]',
      lead: '[Entradilla]',
      sections: [{ h: '[Subtítulo]', p: '[Testimonio]' }],
    })),
  },

  nota: {
    kicker: 'Participación',
    title: 'Escribe una Nota que construye',
    question: '¿Qué recuerdo de Navidad te hace sentir en casa?',
    placeholder: '[Campo de texto]',
    help: 'Nota anónima. Cada Nota es un ladrillo.',
    submit: 'Enviar nota',
    doneTitle: 'Tu nota ya es un ladrillo',
    doneText: (n) => `${n.toLocaleString('es-CO')} de 1.000`,
    doneAction: 'Ver el avance',
  },
};
