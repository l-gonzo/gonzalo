import { useEffect, useState } from 'react'

function Reloj({ idioma }) {
  const [ahora, setAhora] = useState(() => new Date())
  useEffect(() => {
    const reloj = setInterval(() => setAhora(new Date()), 5000)
    return () => clearInterval(reloj)
  }, [])
  const escribir = (opciones) => new Intl.DateTimeFormat(idioma, opciones).format(ahora)
  return (
    <time className="reloj" dateTime={ahora.toISOString()}>
      <span>{escribir({ weekday: 'short', day: 'numeric', month: 'short' })}</span>
      {escribir({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })}
    </time>
  )
}

/** Barra de sistema de la laptop: el nombre, los controles (`children`) y la hora. */
export default function Sistema({ perfil, idioma, children }) {
  return (
    <header className="sistema" data-laptop>
      <a className="marca" href="#home">
        {perfil.marca}
      </a>
      {children}
      <Reloj idioma={idioma} />
    </header>
  )
}
