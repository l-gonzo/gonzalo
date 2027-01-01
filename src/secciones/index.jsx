import Contacto from './Contacto.jsx'
import Educacion from './Educacion.jsx'
import Experiencia from './Experiencia.jsx'
import Habilidades from './Habilidades.jsx'
import Inicio from './Inicio.jsx'
import Proyectos from './Proyectos.jsx'
import SobreMi from './SobreMi.jsx'

// El orden de esta lista es el orden del menú. Los id van en la URL, en inglés en ambos idiomas.
export const secciones = [
  { id: 'home', nombre: (p) => p.interfaz.inicio, contenido: (p) => <Inicio {...p} /> },
  { id: 'about', nombre: (p) => p.sobreMi.titulo, contenido: (p) => <SobreMi {...p.sobreMi} /> },
  {
    id: 'experience',
    nombre: (p) => p.experiencia.titulo,
    contenido: (p) => <Experiencia {...p.experiencia} />,
  },
  {
    id: 'projects',
    nombre: (p) => p.proyectos.titulo,
    contenido: (p) => <Proyectos {...p.proyectos} />,
  },
  {
    id: 'education',
    nombre: (p) => p.educacion.titulo,
    contenido: (p) => <Educacion {...p.educacion} />,
  },
  {
    id: 'skills',
    nombre: (p) => p.habilidades.titulo,
    contenido: (p) => <Habilidades {...p.habilidades} />,
  },
  {
    id: 'contact',
    nombre: (p) => p.contacto.titulo,
    contenido: (p) => <Contacto {...p.contacto} marca={p.marca} />,
  },
]
