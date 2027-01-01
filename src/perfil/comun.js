// Lo que es igual en ambos idiomas.

export const nombre = 'Luis Gonzalo'
export const marca = 'Gonzalo' // en la barra y en el ©
// El correo, codificado para que los bots de spam no lo encuentren. Para cambiarlo, pega aquí lo
// que devuelva btoa('tu@correo.com') en la consola del navegador. Vacío, no se muestra.
export const correo = 'Z28ubWVuZGV6QG91dGxvb2suY29t'
export const enlaces = [
  { etiqueta: 'LinkedIn', texto: 'in/l-gonzalo', icono: 'linkedin', url: 'https://www.linkedin.com/in/l-gonzalo' },
  { etiqueta: 'GitHub', texto: 'l-gonzo', icono: 'github', url: 'https://github.com/l-gonzo' },
]

// Zlide solo se enlaza a Play Store, nunca al repositorio.
export const zlidePlayStore = 'https://play.google.com/store/apps/details?id=com.zlide.app'
export const repoDesbalance =
  'https://github.com/l-gonzo/Optimizaci-n-de-Fronteras-y-Evaluaci-n-en-Espacios-Geom-tricos-de-Alta-Asimetr-a'
export const repoDigitos =
  'https://github.com/l-gonzo/EvaluacionDeRepresentacionesEnReconocimientoDePatrones'

// Tecnologías: [ícono de src/componentes/iconos.json, nombre visible]. Son iguales en ambos idiomas.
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

export const principales = [T.python, T.pytorch, T.react, T.aws, T.docker, T.linux]
export const tecPosgrado = [T.python, T.pytorch, T.sklearn, T.numpy, T.pandas]
export const tecTeracrom = [T.javascript, T.csharp, T.aspnet, T.sqlserver, T.mysql, T.aws, T.docker, T.linux]
export const tecScripps = [T.python, T.react, T.mysql, T.openai, T.selenium]

// Habilidades: solo las herramientas principales, y cuáles se usan en cada habilidad.
// Estadística es la única que cambia de nombre con el idioma.
export const herramientas = (nombreEstadistica) => {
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
