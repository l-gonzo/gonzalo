import { useState } from 'react'
import Icono from '../componentes/Icono.jsx'

// El correo no está en la página hasta que alguien lo pide: así no lo recogen los bots de
// spam. Al hacer clic se muestra y se abre el programa de correo.
function Correo({ codigo, etiqueta, ver }) {
  const [correo, setCorreo] = useState(null)
  const mostrar = () => {
    const direccion = atob(codigo)
    setCorreo(direccion)
    window.location.href = `mailto:${direccion}`
  }
  const contenido = (
    <>
      <Icono id="correo" />
      <strong>{etiqueta}</strong>
      <span>{correo ?? ver}</span>
    </>
  )
  if (!correo) {
    return (
      <button type="button" onClick={mostrar}>
        {contenido}
      </button>
    )
  }
  // El enlace toma el lugar del botón, y también su foco.
  return (
    <a href={`mailto:${correo}`} ref={(enlace) => enlace?.focus({ preventScroll: true })}>
      {contenido}
    </a>
  )
}

export default function Contacto({ texto, etiquetaCorreo, verCorreo, correo, enlaces, marca }) {
  return (
    <>
      <p className="entrada">{texto}</p>
      <ul className="contactos">
        {correo && (
          <li>
            <Correo codigo={correo} etiqueta={etiquetaCorreo} ver={verCorreo} />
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
