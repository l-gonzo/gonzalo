import { fps } from './datos/frames.json'

// El personaje teclea: su sonido y las letras de Inicio siguen el frame en el que va.
const TECLEAR = 'teclear'
const RUTA = `${import.meta.env.BASE_URL}sonidos/teclear.mp3` // empieza con el movimiento
const TOLERANCIA = 0.25 // segundos

const oyentes = new Set()
let contexto = null
let sonido = null // AudioBuffer
let fuente = null // lo que está sonando
let origen = 0 // hora del contexto en la que habría empezado desde cero

async function preparar() {
  contexto = new AudioContext()
  const respuesta = await fetch(RUTA)
  if (!respuesta.ok) throw new Error(`No se pudo cargar ${RUTA}`)
  sonido = await contexto.decodeAudioData(await (await respuesta.blob()).arrayBuffer())
}

// Los navegadores no dejan sonar nada hasta que la persona hace clic o presiona una tecla.
// Si lo hace mientras el personaje teclea, el sonido se une donde va.
const permitir = () => {
  if (contexto && contexto.state !== 'running') contexto.resume().catch(() => {})
}
for (const evento of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(evento, permitir)

const callar = () => {
  fuente?.stop()
  fuente = null
}

// En otra pestaña el personaje se detiene; el sonido también.
document.addEventListener('visibilitychange', () => document.hidden && callar())

// Lo que tarda en salir por la bocina; con audífonos Bluetooth se nota.
const retraso = () => contexto.outputLatency || contexto.baseLatency || 0

const sonar = (segundo) => {
  if (navigator.userActivation?.hasBeenActive) permitir()
  if (fuente || !sonido || contexto.state !== 'running') return
  const desde = segundo + retraso()
  if (desde >= sonido.duration) return
  fuente = contexto.createBufferSource()
  fuente.buffer = sonido
  fuente.connect(contexto.destination)
  fuente.start(0, desde)
  origen = contexto.currentTime - desde
}

/** Segundos que el sonido lleva de ventaja al movimiento, o null si no se oye nada. */
const ventaja = (segundo) => {
  if (!fuente) return null
  const oido = contexto.currentTime - origen - retraso()
  return oido < sonido.duration ? oido - segundo : null
}

/**
 * Lo llama el motor en cada cuadro, y con null al detenerse. `atorado` es que el frame aún
 * no está listo. Mientras suena, el sonido lleva el paso: devuelve cuántos frames le faltan
 * al movimiento para alcanzarlo; si no suena, null.
 */
export function alAvanzar(nombre, posicion, atorado = false) {
  for (const oyente of oyentes) oyente(nombre === TECLEAR ? posicion : null)
  if (nombre !== TECLEAR) {
    callar()
    return null
  }
  const segundo = posicion / fps
  // Una diferencia chica la corrige el movimiento; una grande, el sonido.
  if (Math.abs(ventaja(segundo)) > TOLERANCIA) callar()
  if (!atorado) sonar(segundo)
  const adelanto = ventaja(segundo)
  return adelanto === null ? null : adelanto * fps
}

/** `oyente` recibe el frame del tecleo, o null si no está tecleando. */
export function escucharTecleo(oyente) {
  oyentes.add(oyente)
  // Listo desde antes, para que no se una tarde.
  if (!contexto) preparar().catch((error) => console.error(error))
  return () => oyentes.delete(oyente)
}
