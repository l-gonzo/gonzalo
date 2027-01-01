import { useState } from 'react'
import Anios from './Anios.jsx'
import { escalaDe } from './escala.js'
import Tecnologias from './Tecnologias.jsx'

// Los detalles ocupan la misma celda: el espacio es siempre el del más largo y
// nada brinca al elegir otro puesto.
export default function Experiencia({ lista }) {
  const [elegido, setElegido] = useState(0)
  const { anios, barras } = escalaDe(lista)
  return (
    <>
      <div className="linea">
        <Anios anios={anios} />
        <ul>
          {lista.map((item, i) => {
            const { x, ancho } = barras[i]
            const dentro = x < 30 // el nombre va en la barra o, si hay lugar, a su izquierda
            return (
              <li key={i} style={{ '--i': lista.length - 1 - i }}>
                <button
                  type="button"
                  aria-expanded={i === elegido}
                  aria-controls={`puesto-${i}`}
                  onClick={() => setElegido(i)}
                >
                  <i style={{ left: `${x}%`, width: `${ancho}%` }} />
                  <strong style={dentro ? { left: `${x}%` } : { right: `${100 - x}%`, maxWidth: `${x}%` }}>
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
