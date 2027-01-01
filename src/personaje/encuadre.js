import { pantalla } from './datos/transicion.json'

// Geometría de la transición: dónde va el video en la ventana y dónde queda, dentro de
// él, la pantalla de la laptop.

const CUADRO = [1280, 720] // proporción del video; el canvas del personaje mide 1108 de esos 1280
const PERSONAJE = 1108
const PROPORCION = 1.55 // ancho entre alto de la pantalla de la laptop, vista de frente
const ULTIMAS = pantalla.esquinas.length - 1

const mezclar = (a, b, t) => a + (b - a) * t
export const suave = (valor, desde, hasta) => {
  const t = Math.max(0, Math.min(1, (valor - desde) / (hasta - desde)))
  return t * t * (3 - 2 * t)
}

/** Primer paso en el que se ve la pantalla de frente. */
export const { desde: SE_VE } = pantalla

/** Esquinas de la pantalla en `paso`, en fracciones del video. Después del último, siguen creciendo. */
function esquinasDe(paso) {
  const i = Math.max(0, paso - SE_VE)
  const base = Math.min(Math.floor(i), ULTIMAS - 1)
  const [a, b] = [pantalla.esquinas[base], pantalla.esquinas[base + 1]]
  return a.map((valor, k) => mezclar(valor, b[k], i - base))
}

/**
 * Rectángulo del video en la ventana. Empieza justo encima del personaje (`inicio` es el
 * lugar de su canvas) y termina cubriéndola toda, centrado en la pantalla de la laptop.
 */
export function lugarDelVideo(paso, inicio, ancho, alto) {
  const escala = Math.max(ancho / CUADRO[0], alto / CUADRO[1])
  const [w, h] = CUADRO.map((lado) => lado * escala)
  const e = esquinasDe(paso)
  // Primero sigue al personaje y luego a la laptop.
  const foco = suave(paso, 22, SE_VE + 4)
  const centrar = (centro, lado, hueco) => Math.max(hueco - lado, Math.min(0, hueco / 2 - centro * lado))
  const x = centrar(mezclar(0.45, (e[0] + e[2] + e[4] + e[6]) / 4, foco), w, ancho)
  const y = centrar((e[1] + e[3] + e[5] + e[7]) / 4, h, alto)
  // En vertical hay que ampliarlo mucho más: se deja para el final, ya frente a la laptop.
  const t = suave(paso, 3, ancho < alto ? 73 : 56)
  return {
    t,
    x: mezclar(inicio.left, x, t),
    y: mezclar(inicio.top, y, t),
    ancho: mezclar((inicio.width * CUADRO[0]) / PERSONAJE, w, t),
    alto: mezclar(inicio.height, h, t),
  }
}

// Homografía que lleva el cuadrado unitario a cuatro esquinas (en el sentido del reloj).
function homografia([x0, y0, x1, y1, x2, y2, x3, y3]) {
  const [dx1, dx2, dx3] = [x1 - x2, x3 - x2, x0 - x1 + x2 - x3]
  const [dy1, dy2, dy3] = [y1 - y2, y3 - y2, y0 - y1 + y2 - y3]
  const det = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / det
  const h = (dx1 * dy3 - dx3 * dy1) / det
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h]
}

const aplicar = ([a, b, c, d, e, f, g, h], x, y) => {
  const w = g * x + h * y + 1
  return [(a * x + b * y + c) / w, (d * x + e * y + f) / w]
}

/** `transform` que acomoda la ventana completa, sin deformarla, en la pantalla de la laptop. */
export function enLaPantalla(paso, final, lugar, ancho, alto) {
  const esquinas = esquinasDe(paso).map((v, i) =>
    i % 2 ? lugar.y + v * lugar.alto : lugar.x + v * lugar.ancho,
  )
  const laptop = homografia(esquinas)
  const proporcion = ancho / alto
  const mx = (1 - Math.min(1, proporcion / PROPORCION)) / 2
  const my = (1 - Math.min(1, PROPORCION / proporcion)) / 2
  const dentro = [[mx, my], [1 - mx, my], [1 - mx, 1 - my], [mx, 1 - my]].flatMap(([x, y]) =>
    aplicar(laptop, x, y),
  )
  // Al cruzar el marco, el contenido termina de llenar la ventana.
  const ventana = [0, 0, ancho, 0, ancho, alto, 0, alto]
  const t = suave(paso, final - 5, final)
  const [a, b, c, d, e, f, g, h] = homografia(dentro.map((v, i) => mezclar(v, ventana[i], t)))
  const m = [a / ancho, d / ancho, 0, g / ancho, b / alto, e / alto, 0, h / alto, 0, 0, 1, 0, c, f, 0, 1]
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join()})`
}
