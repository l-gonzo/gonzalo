const ORILLA = 89 // %: de aquí en adelante la etiqueta no cabe a la derecha de su marca

// Los años bajo o sobre una línea de tiempo.
export default function Anios({ anios }) {
  return (
    <div className="anios" aria-hidden="true">
      {anios.map(({ anio, x }) => (
        <span
          key={anio}
          data-orilla={x > ORILLA}
          style={x > ORILLA ? { right: `${100 - x}%` } : { left: `${x}%` }}
        >
          {anio}
        </span>
      ))}
    </div>
  )
}
