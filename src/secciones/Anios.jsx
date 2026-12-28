// Los años bajo o sobre una línea de tiempo.
export default function Anios({ anios }) {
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
