import { MIRADA, REPOSO } from './pista.js'

// Un movimiento nunca se corta: el siguiente espera a que termine y a que el
// personaje esté en la pose base. Mientras espera, el actual va algo más rápido.
const PRISA = 1.35
const PRISA_REPOSO = 2 // del reposo a un movimiento pedido (clic o sección)

const RESPUESTA = 0.26 // segundos que tarda el giro; más alto, más lento y suave
const VELOCIDAD = 130 // máximo de frames por segundo al girar

const limitar = (valor, minimo, maximo) => Math.max(minimo, Math.min(maximo, valor))

/** Si la pista está en la pose desde la que se puede pasar a otro movimiento. */
export function enPoseBase(pista, centro) {
  if (pista.nombre === REPOSO) return Math.abs(pista.haciaPoseBase()) < 1.5
  if (pista.nombre === MIRADA) {
    return Math.abs(pista.posicion - centro) < 1.5 && Math.abs(pista.velocidad) < 25
  }
  return pista.posicion >= pista.ultimo
}

/** Gira hacia `meta` con un resorte sin rebote: arranca y frena con suavidad. */
export function girar(pista, meta, segundos) {
  const w = 2 / RESPUESTA
  const fuerza = w * w * (meta - pista.posicion) - 2 * w * pista.velocidad
  pista.velocidad = limitar(pista.velocidad + fuerza * segundos, -VELOCIDAD, VELOCIDAD)
  pista.posicion = limitar(pista.posicion + pista.velocidad * segundos, 0, pista.ultimo)
}

function ritmoDe(pista, sigue) {
  if (!sigue) return 1
  if (pista.nombre !== REPOSO) return PRISA
  const falta = pista.haciaPoseBase()
  // Al cursor lo sigue cuando termina su recorrido; si ya llegó, no se pasa de la pose.
  if (sigue === MIRADA) return Math.abs(falta) < 1.5 ? 0 : PRISA
  // A un movimiento pedido va por la pose más próxima, aunque sea retrocediendo, y
  // frena al acercarse.
  return limitar(falta / 2, -PRISA_REPOSO, PRISA_REPOSO)
}

/** Avanza el reposo o un movimiento. `sigue` es el nombre del que espera, o null. */
export function recorrer(pista, sigue, frames, segundos) {
  pista.ritmo += (ritmoDe(pista, sigue) - pista.ritmo) * (1 - Math.exp(-segundos / 0.09))
  pista.posicion += pista.ritmo * frames
  if (pista.nombre !== REPOSO) pista.posicion = Math.min(pista.ultimo, pista.posicion)
}
