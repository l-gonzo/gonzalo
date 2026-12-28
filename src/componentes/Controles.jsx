import { secciones } from '../secciones/index.jsx'

// Pausa, avance (en vertical) y botón a la sección siguiente; en la última, el ©.
export default function Controles({ perfil, indice, reproduciendo, alternar, avanzar, inert }) {
  const { interfaz } = perfil
  const siguiente = secciones[indice + 1]
  const etiquetaPausa = reproduciendo ? interfaz.pausar : interfaz.reproducir

  return (
    <div className="controles" inert={inert}>
      <button
        type="button"
        className="pausa"
        aria-label={etiquetaPausa}
        title={etiquetaPausa}
        onClick={alternar}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path d={reproduciendo ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M4 2l10 6-10 6z'} />
        </svg>
      </button>
      <div className="avance" aria-hidden="true">
        {secciones.map(({ id }, i) => (
          <i key={id} data-visto={i <= indice} />
        ))}
      </div>
      {siguiente ? (
        <button
          type="button"
          className="siguiente"
          aria-label={`${interfaz.siguiente}: ${siguiente.nombre(perfil)}`}
          data-inicio={indice === 0}
          onClick={avanzar}
        >
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
            <path d="M8 2.500v11M3.500 9 8 13.500 12.500 9" />
          </svg>
          <span>{siguiente.nombre(perfil)}</span>
        </button>
      ) : (
        <small className="derechos">
          © {new Date().getFullYear()} {perfil.marca}
        </small>
      )}
    </div>
  )
}
