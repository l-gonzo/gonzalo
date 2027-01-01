import {
  correo, enlaces, herramientas, marca, nombre, principales, repoDesbalance, repoDigitos,
  tecPosgrado, tecScripps, tecTeracrom, zlidePlayStore,
} from './comun.js'

const { usa, tecnologias } = herramientas('Estadística')

// Si cambias un texto, cambia también el de en.js.
export default {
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
      [['Machine learning', usa.ml]],
      [['Deep learning', usa.dl], ['Cómputo evolutivo', usa.evolutivo]],
      [['Ciencia de datos', usa.datos]],
      [['Nube y despliegue', usa.nube], ['Desarrollo móvil', usa.movil]],
      [['Desarrollo backend', usa.backend], ['Desarrollo frontend', usa.frontend]],
    ],
    tecnologias,
    competencias: 'Liderazgo, trabajo en equipo, pensamiento crítico y resolución de problemas',
  },

  contacto: {
    titulo: 'Contacto',
    texto: 'Escríbeme por correo o LinkedIn, o revisa mi código en GitHub.',
    etiquetaCorreo: 'Correo',
    escribir: 'Escribir',
    copiado: 'Dirección copiada',
    correo,
    enlaces,
  },

  interfaz: {
    inicio: 'Inicio',
    cargando: 'Cargando',
    contactame: 'Contáctame',
    verPortafolio: 'Presiona enter',
    secciones: 'Secciones',
    abrirLaptop: 'abre mi\nlaptop',
    cerrar: 'Cerrar y volver a Inicio',
    minimizar: 'Minimizar al dock',
    agrandar: 'Agrandar ventana',
    cambiarIdioma: 'ES, cambiar a inglés (EN)',
    pausar: 'Pausar animación',
    reproducir: 'Reproducir animación',
    tocar: 'Interactuar con el personaje',
    personaje: 'Personaje animado con lentes, audífonos y sudadera, frente a una laptop',
  },
}
