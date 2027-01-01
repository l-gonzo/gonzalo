import { fps } from './datos/frames.json'

// El personaje teclea: su sonido y las letras de Inicio siguen el frame en el que va.
const TECLEAR = 'teclear'
const RUTA = `${import.meta.env.BASE_URL}sonidos/teclear.mp3` // empieza con el movimiento

const oyentes = new Set()
let contexto = null
let sonido = null // AudioBuffer
let fuente = null // lo que está sonando

async function preparar() {
  contexto = new AudioContext()
  const respuesta = await fetch(RUTA)
  if (!respuesta.ok) throw new Error(`No se pudo cargar ${RUTA}`)
  sonido = await contexto.decodeAudioData(await (await respuesta.blob()).arrayBuffer())
}

// Los navegadores no dejan sonar nada hasta que la persona hace clic o presiona una tecla.
// Si lo hace mientras el personaje teclea, el sonido se une donde va.
const permitir = () => {
  if (contexto?.state === 'suspended') contexto.resume()
}
for (const evento of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(evento, permitir)

const callar = () => {
  fuente?.stop()
  fuente = null
}

const sonar = (segundo) => {
  if (!contexto) preparar().catch((error) => console.error(error))
  if (fuente || !sonido || contexto.state !== 'running' || segundo >= sonido.duration) return
  fuente = contexto.createBufferSource()
  fuente.buffer = sonido
  fuente.connect(contexto.destination)
  fuente.start(0, segundo)
}

/** Lo llama el motor en cada cuadro, y con null al detenerse. */
export function alAvanzar(nombre, posicion) {
  if (nombre === TECLEAR) sonar(posicion / fps)
  else if (fuente) callar()
  for (const oyente of oyentes) oyente(nombre === TECLEAR ? posicion : null)
}

/** `oyente` recibe el frame del tecleo, o null si no está tecleando. */
export function escucharTecleo(oyente) {
  oyentes.add(oyente)
  return () => oyentes.delete(oyente)
}
