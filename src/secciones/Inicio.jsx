import { useEffect, useState } from 'react'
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

export default function Inicio({ saludo, nombre, roles, principales, interfaz, animado }) {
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
