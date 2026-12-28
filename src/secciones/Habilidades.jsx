import { useLayoutEffect, useRef, useState } from 'react'
import Icono from '../componentes/Icono.jsx'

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
export default function Habilidades({ titulo, filas, tecnologias, competencias }) {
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
