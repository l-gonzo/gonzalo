import Anios from './Anios.jsx'
import { escalaDe } from './escala.js'

export default function Educacion({ titulo, lista }) {
  const { anios, barras } = escalaDe(lista)
  return (
    <>
      <h1>{titulo}</h1>
      <div className="linea linea--estudios">
        <ul>
          {lista.map((item, i) => {
            const { x, ancho, avance } = barras[i]
            // La fecha va del lado de la barra donde sobra espacio.
            const lugar = x > 50 ? { right: `${100 - x}%` } : { left: `${x + ancho}%` }
            return (
              <li key={item.titulo} style={{ '--i': lista.length - 1 - i }}>
                <h2>{item.titulo}</h2>
                <p>{item.detalle}</p>
                <div className="pista">
                  <i style={{ left: `${x}%`, width: `${ancho}%` }}>
                    <b style={{ width: `${avance}%` }} />
                  </i>
                  <span style={lugar}>{item.fecha}</span>
                </div>
              </li>
            )
          })}
        </ul>
        <Anios anios={anios} />
      </div>
    </>
  )
}
