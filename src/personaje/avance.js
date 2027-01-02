import { MIRADA, REPOSO } from './pista.js'

// Un movimiento nunca se corta: el siguiente espera a que termine y a que el
// personaje esté en la pose base. Mientras espera, el actual va algo más rápido.
const PRISA = 1.35
const PRISA_REPOSO = 2 // del reposo a un movimiento pedido (al llegar o al hacer clic)

const PRISA_SALIDA = 3.2 // para que empiece la transición a la laptop

const AJUSTE = 0.1 // segundos en los que un movimiento se empareja con su sonido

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

/**
 * Avanza el reposo o un movimiento. `sigue` es el nombre del que espera, o null. `atraso`
 * son los frames que le faltan para ir con su sonido, o null si no suena: con sonido no se
 * da prisa, solo se ajusta a él.
 */
export function recorrer(pista, { sigue, atraso, frames, segundos }) {
  const meta = atraso === null ? ritmoDe(pista, sigue) : 1
  pista.ritmo += (meta - pista.ritmo) * (1 - Math.exp(-segundos / 0.09))
  // Se acerca al sonido poco a poco, sin retroceder.
  const ajuste = (atraso ?? 0) * (1 - Math.exp(-segundos / AJUSTE))
  const paso = pista.ritmo * frames + ajuste
  pista.posicion += atraso === null ? paso : Math.max(0, paso)
  if (pista.nombre !== REPOSO) pista.posicion = Math.min(pista.ultimo, pista.posicion)
}

/**
 * Lleva la pista a la pose base por el camino más corto, sin cortarla, y la deja ahí.
 * Devuelve si ya llegó.
 */
export function irAPose(pista, centro, frames, segundos) {
  if (pista.nombre === MIRADA) {
    girar(pista, centro, segundos)
    return enPoseBase(pista, centro)
  }
  const { posicion, ultimo } = pista
  const falta =
    pista.nombre === REPOSO ? pista.haciaPoseBase() : posicion < ultimo / 2 ? -posicion : ultimo - posicion
  pista.ritmo = limitar(falta / 2, -PRISA_SALIDA, PRISA_SALIDA)
  pista.posicion += pista.ritmo * frames
  return Math.abs(falta) < 1.5
}
