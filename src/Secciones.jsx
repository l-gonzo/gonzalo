import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Figura, Icono, Trazo } from './Figuras.jsx'

function Tecnologias({ lista }) {
  return (
    <ul className="tecnologias">
      {lista.map(([icono, nombre]) => (
        <li key={nombre} title={nombre}>
          <Icono id={icono} />
          <span>{nombre}</span>
        </li>
      ))}
    </ul>
  )
}

const TURNO = 2600 // ms que se ve cada rol

// Los roles se turnan en el mismo lugar. El botón de pausa también los detiene, y
// quien pidió menos movimiento los ve todos juntos, sin cambios.
function Roles({ roles, animado }) {
  const [turno, setTurno] = useState(0)
  const [fijo] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => {
    if (!animado || fijo) return
    const reloj = setInterval(() => setTurno((n) => n + 1), TURNO)
    return () => clearInterval(reloj)
  }, [animado, fijo])

  if (fijo) return <p className="titular">{roles.join(', ')}</p>

  const actual = turno % roles.length
  const anterior = turno > 0 ? (turno - 1) % roles.length : -1
  return (
    <p className="roles">
      <span className="oculto">{roles.join(', ')}</span>
      {roles.map((rol, i) => (
        <span
          key={rol}
          aria-hidden="true"
          data-estado={i === actual ? 'actual' : i === anterior ? 'anterior' : 'espera'}
        >
          {rol}
        </span>
      ))}
    </p>
  )
}

function Inicio({ saludo, nombre, roles, principales, interfaz, animado }) {
  return (
    <>
      <p className="saludo">{saludo}</p>
      <h1>{nombre}</h1>
      <Roles roles={roles} animado={animado} />
      <div className="acciones">
        <a className="boton" href="#contact">
          {interfaz.contactame}
        </a>
        <a className="enlace" href="#experience">
          {interfaz.verExperiencia}
        </a>
      </div>
      <Tecnologias lista={principales} />
    </>
  )
}

function SobreMi({ titulo, parrafos: [entrada, ...resto], enfoque, idiomas }) {
  return (
    <>
      <h1>{titulo}</h1>
      <p className="entrada">{entrada}</p>
      {resto.map((texto) => (
        <p key={texto}>{texto}</p>
      ))}
      <div className="enfoque">
        <Trazo />
        <ul>
          {enfoque.map((nombre) => (
            <li key={nombre}>{nombre}</li>
          ))}
        </ul>
      </div>
      <p className="idiomas">
        <strong>{idiomas.etiqueta}</strong> {idiomas.valor}
      </p>
    </>
  )
}

// Fechas como años con decimales: '2025-07' → 2025.5. El fin incluye su mes.
const enAnios = (fecha, mesesExtra = 0) => {
  const [anio, mes] = fecha.split('-').map(Number)
  return anio + (mes - 1 + mesesExtra) / 12
}

const hoy = () => {
  const fecha = new Date()
  return fecha.getFullYear() + (fecha.getMonth() + 1) / 12
}

// Escala común de una lista de periodos: posición de cada barra y de cada año, en %.
const escalaDe = (lista) => {
  const ahora = hoy()
  const tramos = lista.map(({ periodo: [desde, hasta] }) => [
    enAnios(desde),
    hasta ? enAnios(hasta, 1) : ahora,
  ])
  const inicio = Math.floor(Math.min(...tramos.map(([desde]) => desde)))
  const fin = Math.max(...tramos.map(([, hasta]) => hasta))
  const pos = (valor) => ((valor - inicio) / (fin - inicio)) * 100
  const anios = Array.from({ length: Math.ceil(fin - inicio) }, (_, i) => inicio + i)
  return {
    anios: anios.map((anio) => ({ anio, x: pos(anio) })),
    barras: tramos.map(([desde, hasta]) => ({
      x: pos(desde),
      ancho: pos(hasta) - pos(desde),
      avance: Math.min(1, Math.max(0, (ahora - desde) / (hasta - desde))) * 100,
    })),
  }
}

function Anios({ anios }) {
  return (
    <div className="anios" aria-hidden="true">
      {anios.map(({ anio, x }) => (
        <span key={anio} style={{ left: `${x}%` }}>
          {anio}
        </span>
      ))}
    </div>
  )
}

// Los detalles ocupan la misma celda: el espacio es siempre el del más largo y
// el personaje no cambia de tamaño al elegir otro puesto.
function Experiencia({ titulo, lista }) {
  const [elegido, setElegido] = useState(0)
  const { anios, barras } = escalaDe(lista)
  return (
    <>
      <h1>{titulo}</h1>
      <div className="linea">
        <Anios anios={anios} />
        <ul>
          {lista.map((item, i) => {
            const { x, ancho } = barras[i]
            const dentro = ancho > 50 // si no cabe en la barra, el nombre va a su izquierda
            return (
              <li key={i} style={{ '--i': lista.length - 1 - i }}>
                <button
                  type="button"
                  aria-expanded={i === elegido}
                  aria-controls={`puesto-${i}`}
                  onClick={() => setElegido(i)}
                >
                  <i style={{ left: `${x}%`, width: `${ancho}%` }} />
                  <strong style={dentro ? { left: `${x}%` } : { right: `${100 - x}%` }}>
                    {item.titulo}
                  </strong>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="logros">
        {lista.map((item, i) => (
          <div key={i} id={`puesto-${i}`} data-visible={i === elegido}>
            <h2>
              {item.detalle} <span>{item.fecha}</span>
            </h2>
            <ul>
              {item.logros.map((logro) => (
                <li key={logro}>{logro}</li>
              ))}
            </ul>
            <Tecnologias lista={item.tecnologias} />
          </div>
        ))}
      </div>
    </>
  )
}

function Educacion({ titulo, lista }) {
  const { anios, barras } = escalaDe(lista)
  return (
    <>
      <h1>{titulo}</h1>
      <div className="linea linea--estudios">
        <ul>
          {lista.map((item, i) => (
            <li key={item.titulo} style={{ '--i': lista.length - 1 - i }}>
              <h2>{item.titulo}</h2>
              <p>{item.detalle}</p>
              <div className="pista">
                <i style={{ left: `${barras[i].x}%`, width: `${barras[i].ancho}%` }}>
                  <b style={{ width: `${barras[i].avance}%` }} />
                </i>
                <span
                  style={
                    barras[i].x > 50 ? { right: `${100 - barras[i].x}%` } : { left: `${barras[i].x + barras[i].ancho}%` }
                  }
                >
                  {item.fecha}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <Anios anios={anios} />
      </div>
    </>
  )
}

// Un proyecto abierto a la vez. La ilustración se dibuja de nuevo cada vez que se abre.
function Proyectos({ titulo, lista }) {
  const [abierto, setAbierto] = useState(0)
  return (
    <>
      <h1>{titulo}</h1>
      <ul className="proyectos">
        {lista.map((item, i) => (
          <li key={item.figura} data-abierto={i === abierto}>
            <h2>
              <button
                type="button"
                aria-expanded={i === abierto}
                aria-controls={`proyecto-${i}`}
                onClick={() => setAbierto(i)}
              >
                {item.titulo}
              </button>
            </h2>
            <div className="ficha" id={`proyecto-${i}`}>
              <div>
                <Figura id={item.figura} />
                <div>
                  <p>{item.detalle}</p>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${item.titulo}: ${item.enlace}`}
                  >
                    <Icono id={item.icono} />
                    <span>{item.enlace}</span>
                  </a>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  )
}

// Una fila del mural. Mide una vez cuánto ocupa su texto por cada px de letra, y con eso
// el CSS la agranda hasta llenar el ancho (--largo).
function Fila({ children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    let vigente = true
    const medir = () => {
      const lista = ref.current
      if (!vigente || !lista) return
      const letra = parseFloat(getComputedStyle(lista).fontSize)
      lista.style.width = 'max-content'
      lista.parentElement.style.setProperty('--largo', lista.offsetWidth / letra)
      lista.style.width = ''
    }
    medir()
    document.fonts.ready.then(medir)
    return () => {
      vigente = false
    }
  })
  return (
    <div className="fila">
      <ul ref={ref}>{children}</ul>
    </div>
  )
}

// Un mural: los nombres de las habilidades llenan el ancho, como en un cartel. Al elegir
// una se marcan sus tecnologías, y al revés.
function Habilidades({ titulo, filas, tecnologias, competencias }) {
  const [fija, setFija] = useState(null) // habilidad elegida con clic, toque o teclado
  const [vista, setVista] = useState(null) // { usa } o { tec } bajo el cursor
  const foco = vista ?? fija
  const alPasar = (donde) => (e) => e.pointerType === 'mouse' && setVista(donde)
  const estado = (activa) => (!foco ? undefined : activa ? 'activa' : 'tenue')

  return (
    <>
      <h1>{titulo}</h1>
      <div className="mural" onPointerLeave={() => setVista(null)}>
        {filas.map((fila, f) => (
          <Fila key={f}>
            {fila.map(([nombre, usa]) => (
              <li
                key={nombre}
                data-estado={estado(foco && (foco.tec ? usa.includes(foco.tec) : foco.nombre === nombre))}
              >
                <button
                  type="button"
                  aria-pressed={fija?.nombre === nombre}
                  onPointerEnter={alPasar({ nombre, usa })}
                  onClick={() => setFija(fija?.nombre === nombre ? null : { nombre, usa })}
                >
                  {nombre}
                  <span className="oculto">: {usa.map(([, tec]) => tec).join(', ')}</span>
                </button>
              </li>
            ))}
          </Fila>
        ))}
        <ul className="mural-tecnologias" aria-hidden="true">
          {tecnologias.map((tec) => (
            <li
              key={tec[1]}
              data-estado={estado(foco && (foco.tec ? foco.tec === tec : foco.usa.includes(tec)))}
              onPointerEnter={alPasar({ tec })}
            >
              <Icono id={tec[0]} />
              <span>{tec[1]}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="competencias">{competencias}</p>
    </>
  )
}

function Contacto({ titulo, texto, etiquetaCorreo, correo, enlaces }) {
  const todos = correo
    ? [{ etiqueta: etiquetaCorreo, texto: correo, url: `mailto:${correo}` }, ...enlaces]
    : enlaces
  return (
    <>
      <h1>{titulo}</h1>
      <p className="entrada">{texto}</p>
      <ul className="contactos">
        {todos.map(({ etiqueta, texto: visible, url, icono }) => (
          <li key={url}>
            <a href={url} target={url.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
              {icono && <Icono id={icono} />}
              <strong>{etiqueta}</strong>
              <span>{visible}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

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
    contenido: (p) => <Contacto {...p.contacto} />,
  },
]
