import Icono from '../componentes/Icono.jsx'

export default function Contacto({ texto, etiquetaCorreo, correo, enlaces, marca }) {
  const todos = correo
    ? [{ etiqueta: etiquetaCorreo, texto: correo, url: `mailto:${correo}` }, ...enlaces]
    : enlaces
  return (
    <>
      <p className="entrada">{texto}</p>
      <ul className="contactos">
        {todos.map(({ etiqueta, texto: visible, url, icono }) => (
          <li key={url}>
            <a href={url} target={url.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
              {icono && <Icono id={icono} />}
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
