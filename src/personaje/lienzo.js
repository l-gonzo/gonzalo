const MEZCLA = 180 // ms de fundido entre dos poses casi iguales

// El canvas es más ancho que un frame: a la izquierda deja sitio para los clips
// `amplio`, donde la mano se sale del cuadro. Proporción respecto al frame (148/960);
// estilos/personaje.css usa la misma.
export const ORILLA = 148 / 960

/** Pinta en el canvas y funde el cambio de un movimiento a otro. */
export function crearLienzo(canvas, { ancho, alto }) {
  const ctx = canvas.getContext('2d')
  const orilla = Math.round(ancho * ORILLA)
  const anchura = ancho + orilla
  let saliente = null // copia de lo último que se vio, para el fundido
  let mezcla = 1

  return {
    mezclando: () => mezcla < 1,
    avanzarMezcla(ms) {
      mezcla = Math.min(1, mezcla + ms / MEZCLA)
    },
    empezarMezcla() {
      saliente ??= document.createElement('canvas')
      saliente.width = canvas.width
      saliente.height = canvas.height
      saliente.getContext('2d').drawImage(canvas, 0, 0)
      mezcla = 0
    },
    // Los clips amplios descubren la orilla izquierda (ver la máscara en estilos/personaje.css).
    marcarAmplio(amplio) {
      canvas.dataset.amplio = amplio
    },
    dibujar(bitmap, amplio) {
      // Cambiar el tamaño borra el canvas; se hace justo antes de pintar.
      if (canvas.width !== anchura || canvas.height !== alto) {
        canvas.width = anchura
        canvas.height = alto
      }
      ctx.imageSmoothingQuality = 'high'
      if (mezcla < 1) {
        ctx.clearRect(0, 0, anchura, alto)
        ctx.drawImage(saliente, 0, 0, anchura, alto)
        ctx.globalAlpha = mezcla
      }
      if (amplio) ctx.drawImage(bitmap, 0, 0, anchura, alto)
      else ctx.drawImage(bitmap, orilla, 0, ancho, alto)
      ctx.globalAlpha = 1
    },
  }
}
