// Todo el contenido de la página está aquí. Edita los textos y guarda.
// Cada texto existe en español (es) y en inglés (en): si cambias uno, cambia el otro.

const nombre = 'Luis Gonzalo'
const marca = 'Gonzalo' // en la barra y en el ©
const correo = '' // Escribe tu correo para que aparezca en la página.
const enlaces = [
  { etiqueta: 'LinkedIn', texto: 'in/l-gonzalo', icono: 'linkedin', url: 'https://www.linkedin.com/in/l-gonzalo' },
  { etiqueta: 'GitHub', texto: 'l-gonzo', icono: 'github', url: 'https://github.com/l-gonzo' },
]

// Zlide solo se enlaza a Play Store, nunca al repositorio.
const zlidePlayStore = 'https://play.google.com/store/apps/details?id=com.zlide.app'
const repoDesbalance =
  'https://github.com/l-gonzo/Optimizaci-n-de-Fronteras-y-Evaluaci-n-en-Espacios-Geom-tricos-de-Alta-Asimetr-a'
const repoDigitos =
  'https://github.com/l-gonzo/EvaluacionDeRepresentacionesEnReconocimientoDePatrones'

// Tecnologías: [ícono de src/iconos.json, nombre visible]. Son iguales en ambos idiomas.
const T = {
  python: ['python', 'Python'],
  javascript: ['javascript', 'JavaScript'],
  csharp: ['csharp', 'C#'],
  php: ['php', 'PHP'],
  sql: ['sql', 'SQL'],
  pytorch: ['pytorch', 'PyTorch'],
  tensorflow: ['tensorflow', 'TensorFlow'],
  sklearn: ['scikitlearn', 'scikit-learn'],
  pandas: ['pandas', 'pandas'],
  numpy: ['numpy', 'NumPy'],
  aspnet: ['dotnet', 'ASP.NET'],
  react: ['react', 'React'],
  flutter: ['flutter', 'Flutter'],
  selenium: ['selenium', 'Selenium'],
  mysql: ['mysql', 'MySQL'],
  sqlserver: ['microsoftsqlserver', 'SQL Server'],
  aws: ['amazonaws', 'AWS EC2'],
  docker: ['docker', 'Docker'],
  linux: ['linux', 'Linux'],
  openai: ['openai', 'OpenAI API'],
}

const principales = [T.python, T.pytorch, T.react, T.aws, T.docker, T.linux]
const tecPosgrado = [T.python, T.pytorch, T.sklearn, T.numpy, T.pandas]
const tecTeracrom = [T.javascript, T.csharp, T.aspnet, T.sqlserver, T.mysql, T.aws, T.docker, T.linux]
const tecScripps = [T.python, T.react, T.mysql, T.openai, T.selenium]

// Habilidades: solo las herramientas principales, y cuáles se usan en cada habilidad.
// Estadística es la única que cambia de nombre con el idioma.
const herramientas = (nombreEstadistica) => {
  const estadistica = ['estadistica', nombreEstadistica]
  return {
    tecnologias: [
      T.python, estadistica, T.pytorch, T.tensorflow, T.sql, T.javascript,
      T.react, T.php, T.flutter, T.docker, T.aws,
    ],
    usa: {
      ml: [T.python, estadistica],
      dl: [T.python, T.pytorch, T.tensorflow],
      evolutivo: [T.python, estadistica],
      datos: [T.python, estadistica, T.sql],
      nube: [T.docker, T.aws],
      backend: [T.python, T.php, T.sql],
      frontend: [T.javascript, T.react],
      movil: [T.flutter],
    },
  }
}
const enEs = herramientas('Estadística')
const enEn = herramientas('Statistics')

const es = {
  nombre,
  marca,
  saludo: 'Hola, soy',
  roles: ['Ingeniero de software', 'Desarrollador web', 'Ingeniero en aprendizaje automático', 'Científico de datos'],
  principales,

  sobreMi: {
    titulo: 'Sobre mí',
    parrafos: [
      'Soy ingeniero en sistemas computacionales y estudio la maestría en Ciencias de la Computación.',
      'Trabajo con datos y modelos de machine learning, desde el análisis hasta la validación de los resultados. También desarrollo aplicaciones web completas: la interfaz, el servidor y su despliegue en la nube.',
    ],
    // Debajo del dibujo: puntos de datos, red y ventana de código
    enfoque: ['Analizo datos', 'Entreno modelos', 'Desarrollo software'],
    idiomas: { etiqueta: 'Idiomas', valor: 'Español (nativo), inglés (B1)' },
  },

  experiencia: {
    titulo: 'Experiencia',
    lista: [
      {
        fecha: 'Feb 2026 – actualidad',
        periodo: ['2026-02', null],
        tecnologias: [...tecPosgrado, ['estadistica', 'Probabilidad y estadística']],
        titulo: 'Tecnológico Nacional de México',
        detalle: 'Estudiante de posgrado',
        logros: [
          'Investigo inteligencia artificial y optimización aplicadas a problemas computacionales complejos.',
          'Implementé técnicas de machine learning para clasificación.',
          'Desarrollé algoritmos poblacionales, heurísticas y métodos de optimización.',
          'Apliqué probabilidad y estadística para analizar y validar resultados experimentales.',
        ],
      },
      {
        fecha: 'Jul 2025 – feb 2026',
        periodo: ['2025-07', '2026-02'],
        tecnologias: tecTeracrom,
        titulo: 'Teracrom',
        detalle: 'Desarrollador de software',
        logros: [
          'Desarrollé aplicaciones web con JavaScript, C#, ASP.NET y SQL Server.',
          'Actualicé sistemas heredados de Visual Basic a ASP.NET.',
          'Migré sistemas a AWS EC2 con Linux, Docker y MySQL.',
          'Probé los sistemas antes del despliegue y di mantenimiento al software existente.',
        ],
      },
      {
        fecha: 'Ene 2023 – jun 2025',
        periodo: ['2023-01', '2025-06'],
        tecnologias: tecScripps,
        titulo: 'Scripps Research Institute',
        detalle: 'Desarrollador de software',
        logros: [
          'Diseñé servicios con la API de OpenAI para automatizar tareas de lenguaje natural.',
          'Rediseñé la arquitectura del proyecto para mejorar su escalabilidad.',
          'Coordiné al equipo de desarrollo.',
          'Desarrollé interfaces en React, backend en Python y pruebas automatizadas con Selenium.',
        ],
      },
    ],
  },

  proyectos: {
    titulo: 'Proyectos',
    lista: [
      {
        titulo: 'Zlide',
        figura: 'telefono',
        icono: 'googleplay',
        detalle: 'Controla presentaciones con los botones de volumen del teléfono y muestra tus notas en su pantalla. Hecha en Flutter.',
        enlace: 'Play Store',
        url: zlidePlayStore,
      },
      {
        titulo: 'Clasificación con clases desbalanceadas',
        figura: 'puntos',
        icono: 'github',
        detalle: 'Detección temprana de cáncer simulada con datos sintéticos y menos de 1\u00a0% de casos positivos. Proyecto de maestría en Python.',
        enlace: 'GitHub',
        url: repoDesbalance,
      },
      {
        titulo: 'Representación de dígitos manuscritos',
        figura: 'digito',
        icono: 'github',
        detalle: 'Comparación de HOG, DCT y PCA sobre los dígitos de USPS, en Python.',
        enlace: 'GitHub',
        url: repoDigitos,
      },
    ],
  },

  educacion: {
    titulo: 'Educación',
    lista: [
      {
        fecha: '2026 – 2027',
        periodo: ['2026-01', '2027-12'],
        titulo: 'Maestría en Ciencias de la Computación',
        detalle: 'Tecnológico Nacional de México, Instituto Tecnológico de León. En curso.',
      },
      {
        fecha: '2019 – 2024',
        periodo: ['2019-01', '2024-12'],
        titulo: 'Ingeniería en Sistemas Computacionales',
        detalle: 'Instituto Tecnológico Superior de Irapuato',
      },
    ],
  },

  habilidades: {
    titulo: 'Habilidades',
    // Cada fila llena el ancho: con un solo nombre queda enorme; con varios, más chica.
    filas: [
      [['Machine learning', enEs.usa.ml]],
      [['Deep learning', enEs.usa.dl], ['Cómputo evolutivo', enEs.usa.evolutivo]],
      [['Ciencia de datos', enEs.usa.datos]],
      [['Nube y despliegue', enEs.usa.nube], ['Desarrollo móvil', enEs.usa.movil]],
      [['Desarrollo backend', enEs.usa.backend], ['Desarrollo frontend', enEs.usa.frontend]],
    ],
    tecnologias: enEs.tecnologias,
    competencias: 'Liderazgo, trabajo en equipo, pensamiento crítico y resolución de problemas',
  },

  contacto: {
    titulo: 'Contacto',
    texto: 'Escríbeme por LinkedIn o revisa mi código en GitHub.',
    etiquetaCorreo: 'Correo',
    correo,
    enlaces,
  },

  interfaz: {
    inicio: 'Inicio',
    cargando: 'Cargando',
    contactame: 'Contáctame',
    verExperiencia: 'Ver experiencia',
    secciones: 'Secciones',
    menu: 'Menú',
    siguiente: 'Siguiente sección',
    cambiarIdioma: 'ES, cambiar a inglés (EN)',
    pausar: 'Pausar animación',
    reproducir: 'Reproducir animación',
    tocar: 'Interactuar con el personaje',
    personaje: 'Personaje animado con lentes, audífonos y sudadera, frente a una laptop',
  },
}

const en = {
  nombre,
  marca,
  saludo: 'Hi, I’m',
  roles: ['Software engineer', 'Web developer', 'Machine learning engineer', 'Data scientist'],
  principales,

  sobreMi: {
    titulo: 'About me',
    parrafos: [
      'I’m a computer systems engineer pursuing a master’s degree in Computer Science.',
      'I work with data and machine learning models, from analysis to validating the results. I also build complete web applications: the interface, the server and their deployment to the cloud.',
    ],
    enfoque: ['I analyze data', 'I train models', 'I build software'],
    idiomas: { etiqueta: 'Languages', valor: 'Spanish (native), English (B1)' },
  },

  experiencia: {
    titulo: 'Experience',
    lista: [
      {
        fecha: 'Feb 2026 – present',
        periodo: ['2026-02', null],
        tecnologias: [...tecPosgrado, ['estadistica', 'Probability and statistics']],
        titulo: 'Tecnológico Nacional de México',
        detalle: 'Graduate student',
        logros: [
          'I research artificial intelligence and optimization applied to complex computational problems.',
          'Implemented machine learning techniques for classification.',
          'Developed population-based algorithms, heuristics and optimization methods.',
          'Applied probability and statistics to analyze and validate experimental results.',
        ],
      },
      {
        fecha: 'Jul 2025 – Feb 2026',
        periodo: ['2025-07', '2026-02'],
        tecnologias: tecTeracrom,
        titulo: 'Teracrom',
        detalle: 'Software developer',
        logros: [
          'Built web applications with JavaScript, C#, ASP.NET and SQL Server.',
          'Upgraded legacy Visual Basic systems to ASP.NET.',
          'Migrated systems to AWS EC2 with Linux, Docker and MySQL.',
          'Tested systems before deployment and maintained existing software.',
        ],
      },
      {
        fecha: 'Jan 2023 – Jun 2025',
        periodo: ['2023-01', '2025-06'],
        tecnologias: tecScripps,
        titulo: 'Scripps Research Institute',
        detalle: 'Software developer',
        logros: [
          'Designed services with the OpenAI API to automate natural language tasks.',
          'Redesigned the project’s architecture to improve scalability.',
          'Coordinated the development team.',
          'Built React interfaces, Python back ends and automated tests with Selenium.',
        ],
      },
    ],
  },

  proyectos: {
    titulo: 'Projects',
    lista: [
      {
        titulo: 'Zlide',
        figura: 'telefono',
        icono: 'googleplay',
        detalle: 'Control presentations with your phone’s volume buttons and read your notes on its screen. Built with Flutter.',
        enlace: 'Play Store',
        url: zlidePlayStore,
      },
      {
        titulo: 'Classification with imbalanced classes',
        figura: 'puntos',
        icono: 'github',
        detalle: 'Simulated early cancer screening with synthetic data and under 1% positive cases. Master’s project in Python.',
        enlace: 'GitHub',
        url: repoDesbalance,
      },
      {
        titulo: 'Handwritten digit representations',
        figura: 'digito',
        icono: 'github',
        detalle: 'Comparison of HOG, DCT and PCA on the USPS digits, in Python.',
        enlace: 'GitHub',
        url: repoDigitos,
      },
    ],
  },

  educacion: {
    titulo: 'Education',
    lista: [
      {
        fecha: '2026 – 2027',
        periodo: ['2026-01', '2027-12'],
        titulo: 'Master’s in Computer Science',
        detalle: 'Tecnológico Nacional de México, Instituto Tecnológico de León. In progress.',
      },
      {
        fecha: '2019 – 2024',
        periodo: ['2019-01', '2024-12'],
        titulo: 'Bachelor’s in Computer Systems Engineering',
        detalle: 'Instituto Tecnológico Superior de Irapuato',
      },
    ],
  },

  habilidades: {
    titulo: 'Skills',
    // Cada fila llena el ancho: con un solo nombre queda enorme; con varios, más chica.
    filas: [
      [['Machine learning', enEn.usa.ml]],
      [['Deep learning', enEn.usa.dl], ['Evolutionary computation', enEn.usa.evolutivo]],
      [['Data science', enEn.usa.datos]],
      [['Cloud and deployment', enEn.usa.nube], ['Mobile development', enEn.usa.movil]],
      [['Back-end development', enEn.usa.backend], ['Front-end development', enEn.usa.frontend]],
    ],
    tecnologias: enEn.tecnologias,
    competencias: 'Leadership, teamwork, critical thinking and problem solving',
  },

  contacto: {
    titulo: 'Contact',
    texto: 'Message me on LinkedIn or check out my code on GitHub.',
    etiquetaCorreo: 'Email',
    correo,
    enlaces,
  },

  interfaz: {
    inicio: 'Home',
    cargando: 'Loading',
    contactame: 'Contact me',
    verExperiencia: 'View experience',
    secciones: 'Sections',
    menu: 'Menu',
    siguiente: 'Next section',
    cambiarIdioma: 'EN, switch to Spanish (ES)',
    pausar: 'Pause animation',
    reproducir: 'Play animation',
    tocar: 'Interact with the character',
    personaje: 'Animated character with glasses, headphones and a hoodie, in front of a laptop',
  },
}

export const perfiles = { es, en }
