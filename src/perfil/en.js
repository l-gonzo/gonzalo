import {
  correo, enlaces, herramientas, marca, nombre, principales, repoDesbalance, repoDigitos,
  tecPosgrado, tecScripps, tecTeracrom, zlidePlayStore,
} from './comun.js'

const { usa, tecnologias } = herramientas('Statistics')

// Si cambias un texto, cambia también el de es.js.
export default {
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
      [['Machine learning', usa.ml]],
      [['Deep learning', usa.dl], ['Evolutionary computation', usa.evolutivo]],
      [['Data science', usa.datos]],
      [['Cloud and deployment', usa.nube], ['Mobile development', usa.movil]],
      [['Back-end development', usa.backend], ['Front-end development', usa.frontend]],
    ],
    tecnologias,
    competencias: 'Leadership, teamwork, critical thinking and problem solving',
  },

  contacto: {
    titulo: 'Contact',
    texto: 'Message me by email or on LinkedIn, or check out my code on GitHub.',
    etiquetaCorreo: 'Email',
    escribir: 'Write',
    copiado: 'Address copied',
    correo,
    enlaces,
  },

  interfaz: {
    inicio: 'Home',
    cargando: 'Loading',
    contactame: 'Contact me',
    verPortafolio: 'Press enter',
    secciones: 'Sections',
    abrirLaptop: 'open my\nlaptop',
    cerrar: 'Close and go back to Home',
    minimizar: 'Minimize to the dock',
    agrandar: 'Maximize window',
    cambiarIdioma: 'EN, switch to Spanish (ES)',
    pausar: 'Pause animation',
    reproducir: 'Play animation',
    tocar: 'Interact with the character',
    personaje: 'Animated character with glasses, headphones and a hoodie, in front of a laptop',
  },
}
