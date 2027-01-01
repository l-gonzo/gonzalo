/** Pausa e idioma. En Inicio van en las esquinas; en la laptop, en la barra de sistema. */
export default function Controles({ interfaz, idioma, cambiarIdioma, reproduciendo, alternar }) {
  const etiquetaPausa = reproduciendo ? interfaz.pausar : interfaz.reproducir

  return (
    <>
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
      <button
        type="button"
        className="idioma"
        aria-label={interfaz.cambiarIdioma}
        data-idioma={idioma}
        onClick={cambiarIdioma}
      >
        <span>EN</span>
        <span>ES</span>
      </button>
    </>
  )
}
