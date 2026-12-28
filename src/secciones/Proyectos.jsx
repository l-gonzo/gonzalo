import { useState } from 'react'
import Figura from '../componentes/Figura.jsx'
import Icono from '../componentes/Icono.jsx'

// Un proyecto abierto a la vez. La ilustración se dibuja de nuevo cada vez que se abre.
export default function Proyectos({ titulo, lista }) {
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
