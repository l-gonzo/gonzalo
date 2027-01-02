import { enPoseBase, girar, irAPose, recorrer } from './avance.js'
import { giroHacia } from './cursor.js'
import { crearLienzo } from './lienzo.js'
import { MIRADA, REPOSO, crearPista } from './pista.js'

const ADELANTO = 8 // frames que se decodifican por anticipado
const QUIETO = 4000 // ms sin mover el cursor para volver al reposo

/** Lo que el motor recuerda aunque se pause o cambie el tamaño de la ventana. */
export const crearMemoria = () => ({
  nombre: REPOSO, // movimiento en curso
  posicion: undefined, // y su frame
  pendiente: null, // movimiento descargado que espera su turno; gana el último
  luego: null, // el que va después de ese, sin que se lo pidan
  cursor: null, // { x, hora } del último movimiento
  finMirada: -Infinity, // hora en que dejó de seguir el cursor por estar quieto
})

/**
 * Elige qué movimiento toca, lo avanza y lo dibuja en cada cuadro. Si no se
 * `reproduce`, dibuja el frame actual y se detiene. Con `pose.posar` va a la pose base y
 * espera ahí. `alAvanzar` recibe en cada cuadro el movimiento y su frame, o null si se
 * detiene, y dice cuánto le falta para ir con su sonido. Devuelve la función que lo apaga.
 */
export function iniciarMotor({
  canvas, memoria, pose, reposo, biblioteca, clips, mirada, fps, tamano, reproduciendo, alAvanzar,
}) {
  const lienzo = crearLienzo(canvas, tamano)
  const animar = reproduciendo && reposo.length > 1
  let siguiente = null // pista que espera su turno
  let dibujado = -1
  let anterior
  let atraso = null // frames que le faltan al movimiento para ir con su sonido
  let raf

  const abrir = (nombre, posicion) => {
    if (nombre === REPOSO) return crearPista(REPOSO, reposo, { ciclico: true, posicion })
    const inicio = nombre === MIRADA ? mirada.centro : 0
    return crearPista(nombre, biblioteca.archivos(nombre), { posicion: posicion ?? inicio })
  }

  let pista = abrir(memoria.nombre, memoria.posicion)
  const esAmplio = () => clips[pista.nombre]?.amplio === true
  lienzo.marcarAmplio(esAmplio())

  // Mientras lo sigue, el cursor cuenta hasta que se queda quieto. Si aún no lo
  // sigue, basta con que se haya movido: no caduca aunque un gesto tarde en terminar.
  const cursorActivo = (ahora) => {
    if (!biblioteca.archivos(MIRADA) || !memoria.cursor) return false
    const { hora } = memoria.cursor
    return pista.nombre === MIRADA ? ahora - hora <= QUIETO : hora > memoria.finMirada
  }

  const preparar = (nombre) => {
    if (siguiente?.nombre !== nombre) {
      siguiente?.cerrar()
      siguiente = nombre && abrir(nombre)
    }
    if (!siguiente) return
    for (let i = 0; i <= 4; i++) siguiente.pedir(siguiente.posicion + i)
  }

  const cambiar = (ahora) => {
    const { nombre } = siguiente
    if (nombre === memoria.pendiente) memoria.pendiente = null
    // El tiempo de cursor quieto cuenta desde que empieza a seguirlo.
    if (nombre === MIRADA) memoria.cursor.hora = ahora
    else if (nombre === REPOSO && pista.nombre === MIRADA) memoria.finMirada = ahora
    lienzo.empezarMezcla()
    pista.cerrar()
    pista = siguiente
    siguiente = null
    dibujado = -1
    atraso = null
    lienzo.marcarAmplio(esAmplio())
  }

  // Nombre del movimiento que debe seguir, o null si continúa el actual.
  const elegir = (objetivo, activo) => {
    const { nombre } = pista
    // Ya que sigue el cursor, no vuelve al reposo solo por pasar por el centro.
    const seguir = nombre === MIRADA ? activo : objetivo !== mirada.centro
    const elegido = memoria.pendiente ?? (seguir ? MIRADA : REPOSO)
    return elegido === nombre ? null : elegido
  }

  // Cambia de pista solo cuando la actual está en la pose base. Devuelve el
  // movimiento por el que la actual debe ir hacia esa pose, o null.
  const planear = (objetivo, activo, ahora) => {
    if (pista.nombre !== REPOSO && pista.nombre !== MIRADA) {
      if (memoria.pendiente === pista.nombre) memoria.pendiente = null
      if (pista.posicion < pista.ultimo - 5) return memoria.pendiente
    }
    if (!memoria.pendiente && memoria.luego && biblioteca.archivos(memoria.luego)) {
      memoria.pendiente = memoria.luego
      memoria.luego = null
    }
    const sigue = elegir(objetivo, activo)
    preparar(sigue)
    if (sigue && enPoseBase(pista, mirada.centro) && siguiente.frame(siguiente.posicion)) {
      cambiar(ahora)
      return null
    }
    return sigue
  }

  const pasoActual = () =>
    pista.nombre === MIRADA ? Math.round(pista.posicion) : Math.floor(pista.posicion)

  const pedirAlrededor = (paso) => {
    pista.pedir(paso)
    if (!animar) return
    if (pista.nombre === MIRADA) {
      // Solo los que se van a ver a esta velocidad, y los vecinos.
      for (let i = 1; i <= 8; i++) {
        pista.pedir(Math.round(pista.posicion + (pista.velocidad * i) / 60))
      }
      pista.pedir(paso - 1)
      pista.pedir(paso + 1)
    } else {
      const sentido = pista.ritmo < 0 ? -1 : 1
      for (let i = 1; i <= ADELANTO; i++) pista.pedir(paso + i * sentido)
    }
  }

  const soltarLejanos = (paso) => {
    const mirando = pista.nombre === MIRADA
    const adelante = mirando ? 3 + Math.ceil((Math.abs(pista.velocidad) * 8) / 60) : ADELANTO
    const retrocede = (mirando ? pista.velocidad : pista.ritmo) < 0
    pista.soltarFuera(paso - (retrocede ? adelante : 3), paso + (retrocede ? 3 : adelante))
  }

  const pintar = (visible, delta) => {
    const mezclando = lienzo.mezclando()
    if (mezclando) lienzo.avanzarMezcla(delta)
    if (dibujado === visible && !mezclando) return
    lienzo.dibujar(pista.frame(visible), esAmplio())
    dibujado = visible
  }

  const avanzar = (segundos, objetivo, sigue) => {
    if (pista.nombre === MIRADA) girar(pista, sigue ? mirada.centro : objetivo, segundos)
    else recorrer(pista, { sigue, atraso, frames: fps * segundos, segundos })
    atraso = alAvanzar(pista.nombre, pista.posicion)
    memoria.nombre = pista.nombre
    memoria.posicion = pista.posicion
  }

  const posar = (segundos) => {
    alAvanzar(null)
    pose.lista = irAPose(pista, mirada.centro, fps * segundos, segundos)
    const gesto = pista.nombre !== REPOSO && pista.nombre !== MIRADA
    // Un gesto que se dejó a medias ya terminó: al volver no se retoma.
    if (pose.lista && gesto) pista.posicion = pista.ultimo
    memoria.nombre = pose.lista && gesto ? REPOSO : pista.nombre
    memoria.posicion = pose.lista && gesto ? undefined : pista.posicion
  }

  const animarCuadro = (ahora) => {
    if (pose.posar) memoria.pendiente = memoria.luego = null
    const activo = cursorActivo(ahora)
    const objetivo = activo ? giroHacia(memoria.cursor.x, canvas, mirada) : mirada.centro
    const sigue = pose.posar ? null : planear(objetivo, activo, ahora)
    const mirando = pista.nombre === MIRADA
    const paso = pasoActual()
    pedirAlrededor(paso)

    // Si el frame exacto aún no está listo, sirve uno contiguo.
    const visible = pista.cercano(paso, mirando ? ADELANTO : 2)
    if (visible !== undefined) {
      const delta = anterior === undefined ? 0 : ahora - anterior
      pintar(visible, delta)
      soltarLejanos(paso)
      // El tope evita un brinco al volver de otra pestaña. El del giro y la pose es menor
      // para que no se pasen; un movimiento sí recupera el tiempo de un cuadro lento.
      const tope = mirando || pose.posar ? 1000 / fps : 250
      const segundos = Math.min(delta, tope) / 1000
      if (pose.posar) posar(segundos)
      else avanzar(segundos, objetivo, sigue)
    } else if (!pose.posar) alAvanzar(pista.nombre, pista.posicion, true)
    anterior = ahora
    raf = requestAnimationFrame(animarCuadro)
  }

  // En pausa: espera a que se decodifique el frame actual, lo dibuja y termina.
  const dibujarQuieto = () => {
    const paso = pasoActual()
    pedirAlrededor(paso)
    if (pista.frame(paso)) pintar(paso, 0)
    else raf = requestAnimationFrame(dibujarQuieto)
  }

  raf = requestAnimationFrame(animar ? animarCuadro : dibujarQuieto)
  return () => {
    cancelAnimationFrame(raf)
    alAvanzar(null)
    pista.cerrar()
    siguiente?.cerrar()
  }
}
