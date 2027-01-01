import { useEffect, useState } from 'react'
import Icono from '../componentes/Icono.jsx'

const AVISO = 2500 // ms que se ve "Copiado"

// La dirección nunca se muestra en la página, para que no la recojan los bots de spam. Al
// hacer clic se abre el programa de correo y, por si no hay uno, también se copia.
function Correo({ codigo, etiqueta, escribir, copiado }) {
  const [aviso, setAviso] = useState(false)
  useEffect(() => {
    if (!aviso) return undefined
    const espera = setTimeout(() => setAviso(false), AVISO)
    return () => clearTimeout(espera)
  }, [aviso])

  const abrir = () => {
    const direccion = atob(codigo)
    navigator.clipboard?.writeText(direccion).then(
      () => setAviso(true),
      () => {}, // sin permiso para copiar: queda el programa de correo
    )
    window.location.href = `mailto:${direccion}`
  }

  return (
    <button type="button" onClick={abrir}>
      <Icono id="correo" />
      <strong>{etiqueta}</strong>
      <span role="status">{aviso ? copiado : escribir}</span>
    </button>
  )
}

export default function Contacto({ texto, etiquetaCorreo, escribir, copiado, correo, enlaces, marca }) {
  return (
    <>
      <p className="entrada">{texto}</p>
      <ul className="contactos">
        {correo && (
          <li>
            <Correo codigo={correo} etiqueta={etiquetaCorreo} escribir={escribir} copiado={copiado} />
          </li>
        )}
        {enlaces.map(({ etiqueta, texto: visible, url, icono }) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noreferrer">
              <Icono id={icono} />
              <strong>{etiqueta}</strong>
              <span>{visible}</span>
            </a>
          </li>
        ))}
      </ul>
      <small className="derechos">
        © {new Date().getFullYear()} {marca}
      </small>
    </>
  )
}
