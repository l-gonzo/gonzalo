// Consultas de pantalla que también usa el código; deben coincidir con las de src/estilos.

/** Teléfono: la barra se vuelve un menú (estilos/barra.css). */
export const MOVIL = '(max-width: 760px)'

/** Teléfono y tableta en vertical: el contenido va debajo del personaje. */
export const VERTICAL = '(orientation: portrait), (max-width: 760px) and (min-height: 481px)'

export const prefiereSinMovimiento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches
