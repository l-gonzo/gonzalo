import { useEffect, useState } from 'react'
import useEscritura from '../hooks/useEscritura.js'
import { prefiereSinMovimiento } from '../pantalla.js'
import Tecnologias from './Tecnologias.jsx'

const TURNO = 2600 // ms que se ve cada rol

// Los roles se turnan en el mismo lugar. El botón de pausa también los detiene, y
// quien pidió menos movimiento los ve todos juntos, sin cambios.
function Roles({ roles, animado }) {
  const [turno, setTurno] = useState(0)
  const [fijo] = useState(prefiereSinMovimiento)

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

// La entrada a la laptop: una tecla Enter. La del teclado hace lo mismo, salvo que haya un
// botón o enlace enfocado, que es lo que entonces debe activar.
function Entrar({ texto }) {
  useEffect(() => {
    const alTeclear = (e) => {
      if (e.key !== 'Enter' || e.repeat || e.target.closest?.('a, button')) return
      window.location.hash = 'about'
    }
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [])

  return (
    <a className="entrar" href="#about" aria-keyshortcuts="Enter">
      <kbd aria-hidden="true">
        <span>
          enter
          <svg viewBox="0 0 24 24">
            <path d="M19 6v5.5a2.5 2.5 0 0 1-2.5 2.5H5M9 9.5 4.5 14 9 18.5" />
          </svg>
        </span>
      </kbd>
      {texto}
    </a>
  )
}

export default function Inicio({
  saludo, nombre, roles, principales, interfaz, animado, escribe, alEscribirSolas,
}) {
  const [cursorRef, escrito] = useEscritura(animado && escribe, alEscribirSolas)
  return (
    <>
      <p className="saludo">{saludo}</p>
      <h1>{nombre}</h1>
      <Roles roles={roles} animado={animado && escrito} />
      <div className="acciones">
        <Entrar texto={interfaz.verPortafolio} />
        <a className="enlace" href="#contact">
          {interfaz.contactame}
        </a>
      </div>
      <Tecnologias lista={principales} />
      {!escrito && <i className="cursor-texto" ref={cursorRef} aria-hidden="true" />}
    </>
  )
}
