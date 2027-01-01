let abrir

/** Se cumple cuando la pantalla de carga empieza a levantarse (Carga.jsx). */
export const telon = new Promise((listo) => {
  abrir = listo
})
export const abrirTelon = () => abrir()
