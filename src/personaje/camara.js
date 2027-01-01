import { descargarTodos } from './biblioteca.js'
import { total } from './datos/transicion.json'
import { SE_VE, enLaPantalla, lugarDelVideo, suave } from './encuadre.js'
import { crearPista } from './pista.js'

const FINAL = total - 1
// Frames por segundo (el video es de 24). Divisores de 60: cada frame dura lo mismo en
// pantalla; con 36, unos duraban un cuadro y otros dos, y se veía a tirones.
const VELOCIDAD = 30
const VELOCIDAD_INICIO = 60 // en el arranque, donde casi no hay movimiento
const ARRANQUE = 18 // frames que dura ese arranque
const ACERCA = SE_VE - 6 // al entrar, aquí se monta la sección
const ALEJA = 12 // al salir, aquí regresa el texto de Inicio
const FUNDIDO = 180 // ms entre el personaje y el video, en la misma pose
const ESPERA_POSE = 700 // ms máximos para que el personaje llegue a la pose base
const ESPERA_RED = 2500 // ms máximos de espera por los frames; después, cambio directo
const SALTO = 170 // ms del cambio directo; igual que en estilos/panel.css
const LISTOS = 4 // frames decodificados que se esperan antes de arrancar
const ADELANTO = 8 // frames que se decodifican por anticipado
const RESOLUCION = 2560 // px de ancho del video: dibujar a más no agrega detalle

const TRANSPARENTE = 'rgb(15 17 20 / 0)' // --fondo
const FONDO = '#0f1114'

// La esquina de la ventana, vista desde el elemento (sin contar su `transform`).
const esquina = (elemento) => {
  let [x, y] = [0, 0]
  for (let e = elemento; e; e = e.offsetParent) {
    x -= e.offsetLeft
    y -= e.offsetTop
  }
  return `${x}px ${y}px`
}

/**
 * Los avisos de cuadro llegan con pequeñas variaciones. Devuelve el tiempo en cuadros enteros
 * de la pantalla, sea de 60 Hz o de más, para avanzar siempre lo mismo.
 */
function crearCompas() {
  let periodo = 1000 / 60
  return (ms) => {
    if (ms > 4 && ms < periodo * 1.4) periodo += (ms - periodo) * 0.1
    return Math.max(1, Math.round(ms / periodo)) * periodo
  }
}

/**
 * La cámara va del personaje (0) a la pantalla de su laptop (FINAL) y de regreso. Es un
 * solo recorrido: si se cambia de idea a la mitad, vuelve desde donde está.
 *
 * `capas()` da los elementos que se ven dentro de la laptop.
 * `pose` conecta con el motor del personaje: con `posar` va a la pose base y ahí espera;
 * `lista` indica que ya llegó. `alCercar(bool)` avisa cuándo cambiar el contenido y
 * `alLlegar(adentro)`, que terminó.
 */
export function crearCamara({ canvas, capas, escenario, fundido, pose, adentro, alCercar, alLlegar }) {
  const ctx = canvas.getContext('2d', { alpha: false })
  let destino = adentro
  let cerca = adentro
  let paso = adentro ? FINAL : 0
  let ritmo = 0
  let opacidad = 0
  let archivos = null
  let descarga = null
  let pista = null
  let dibujado // último frame que se vio
  let medida = '' // y el tamaño de la ventana en que se dibujó
  const compas = crearCompas()
  let raf = 0
  let reloj = 0
  let anterior
  let inicio // hora en que se pidió el viaje
  pose.posar = adentro

  const cambiarCerca = (valor) => {
    if (cerca === valor) return
    cerca = valor
    alCercar(valor)
  }

  const cargar = () => {
    descarga ??= descargarTodos('clips/transicion', total).then(
      (lista) => {
        archivos = lista
      },
      (error) => {
        console.error(error)
        descarga = null
      },
    )
  }

  const detener = () => {
    cancelAnimationFrame(raf)
    clearTimeout(reloj)
    raf = 0
    pista?.cerrar()
    pista = null
    dibujado = undefined
    opacidad = 0
    canvas.style.visibility = ''
  }

  const terminar = () => {
    detener()
    paso = destino ? FINAL : 0
    ritmo = 0
    if (destino) for (const capa of capas()) capa.removeAttribute('style')
    pose.posar = destino
    cambiarCerca(destino)
    alLlegar(destino)
  }

  // Difumina una orilla del video hacia el fondo, entre `desde` (cubierto) y `hasta`.
  const difuminar = (vertical, desde, hasta, ancho, alto) => {
    if (Math.abs(hasta - desde) < 0.5) return
    const g = vertical
      ? ctx.createLinearGradient(0, desde, 0, hasta)
      : ctx.createLinearGradient(desde, 0, hasta, 0)
    g.addColorStop(0, FONDO)
    g.addColorStop(1, TRANSPARENTE)
    ctx.fillStyle = g
    const [a, b] = desde < hasta ? [-1, hasta] : [hasta, (vertical ? alto : ancho) + 1]
    if (vertical) ctx.fillRect(0, a, ancho, b - a)
    else ctx.fillRect(a, 0, b - a, alto)
  }

  // Al inicio, las mismas orillas que el personaje (estilos/personaje.css). Se abren
  // conforme el video llega a los bordes de la ventana.
  const abrirOrillas = (visible, lugar, ancho, alto) => {
    const px = lugar.ancho / 1280
    const queda = 1 - suave(visible, 3, 34)
    const orilla = (hueco) => Math.min(110 * px, Math.max(0, hueco) * 1.5)
    const izquierda = lugar.x + 148 * px * queda
    difuminar(false, izquierda, izquierda + Math.max(153 * px * queda, orilla(lugar.x)), ancho, alto)
    const derecha = lugar.x + lugar.ancho - 172 * px * queda
    const faltaDerecha = ancho - (lugar.x + lugar.ancho)
    difuminar(false, derecha, derecha - Math.max(155 * px * queda, orilla(faltaDerecha)), ancho, alto)
    difuminar(true, lugar.y, lugar.y + Math.max(65 * px * queda, orilla(lugar.y)), ancho, alto)
    const pie = fundido.getBoundingClientRect()
    if (pie.height) {
      const y = pie.top + lugar.t * alto
      difuminar(true, y + 62, y, ancho, alto)
    }
    const abajo = lugar.y + lugar.alto
    difuminar(true, abajo, abajo - orilla(alto - abajo), ancho, alto)
  }

  const dibujar = (bitmap, visible) => {
    const { innerWidth: ancho, innerHeight: alto } = window
    const lugar = lugarDelVideo(visible, escenario.getBoundingClientRect(), ancho, alto)
    const densidad = Math.min(window.devicePixelRatio, Math.max(1, RESOLUCION / Math.max(ancho, alto * 16 / 9)))
    const [w, h] = [Math.round(ancho * densidad), Math.round(alto * densidad)]
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    ctx.setTransform(densidad, 0, 0, densidad, 0, 0)
    ctx.imageSmoothingQuality = 'high'
    ctx.fillStyle = FONDO
    ctx.fillRect(0, 0, ancho, alto)
    ctx.drawImage(bitmap, lugar.x, lugar.y, lugar.ancho, lugar.alto)

    abrirOrillas(visible, lugar, ancho, alto)
    if (cerca) {
      const enciende = suave(visible, SE_VE, SE_VE + 6)
      const transform = enLaPantalla(Math.max(visible, SE_VE), FINAL, lugar, ancho, alto)
      // Todas giran desde la esquina de la ventana, como una sola superficie.
      const lista = capas()
      const origenes = lista.map(esquina)
      lista.forEach(({ style }, i) => {
        style.visibility = enciende ? '' : 'hidden'
        style.opacity = enciende
        style.transformOrigin = origenes[i]
        style.transform = transform
      })
    }
  }

  // El frame que toca, o uno contiguo si aún no se decodifica. Nunca uno anterior al que
  // ya se vio: pueden decodificarse en desorden y se notaría un brinco hacia atrás.
  const buscar = () => {
    pista ??= crearPista('transicion', archivos)
    const sentido = destino ? 1 : -1
    const cual = Math.round(paso)
    for (let i = 0; i <= ADELANTO; i++) pista.pedir(cual + i * sentido)
    pista.soltarFuera(paso - ADELANTO - 2, paso + ADELANTO + 2)
    const cercano = pista.cercano(cual, 2)
    const retrocede = (cercano - dibujado) * sentido < 0 && pista.frame(dibujado)
    return retrocede ? dibujado : cercano
  }

  const avanzar = (ms) => {
    const meta = (paso < ARRANQUE ? VELOCIDAD_INICIO : VELOCIDAD) * (destino ? 1 : -1)
    ritmo += (meta - ritmo) * (1 - Math.exp(-ms / 110))
    paso = Math.max(0, Math.min(FINAL, paso + (ritmo * ms) / 1000))
    if (destino && paso >= ACERCA) cambiarCerca(true)
    if (!destino && paso <= ALEJA) cambiarCerca(false)
  }

  // Sale de la pose base, para que el personaje no brinque.
  const esperaPose = (ahora) =>
    paso === 0 && destino && !pose.lista && ahora - inicio < ESPERA_POSE

  // Arranca con varios frames listos, para no alcanzar a la decodificación.
  const faltanFrames = (ahora) => {
    if (dibujado !== undefined || ahora - inicio > ESPERA_RED) return false
    const fin = paso + LISTOS * (destino ? 1 : -1)
    return fin >= 0 && fin <= FINAL && !pista.frame(Math.round(fin))
  }

  // El mismo frame no se dibuja dos veces.
  const pintar = (visible) => {
    // Si se acaban de montar las capas de la laptop, también hay que acomodarlas.
    const actual = `${window.innerWidth}x${window.innerHeight} ${cerca} ${capas().length}`
    if (visible === dibujado && actual === medida) return
    dibujar(pista.frame(visible), visible)
    dibujado = visible
    medida = actual
  }

  const cuadro = (ahora) => {
    raf = requestAnimationFrame(cuadro)
    const ms = anterior === undefined ? 0 : compas(Math.min(50, ahora - anterior))
    anterior = ahora
    if (!archivos) {
      if (ahora - inicio > ESPERA_RED) terminar()
      return
    }
    const visible = buscar()
    if (visible === undefined || esperaPose(ahora) || faltanFrames(ahora)) return
    pintar(visible)
    const alFinal = paso === (destino ? FINAL : 0)
    opacidad = Math.max(0, Math.min(1, opacidad + (alFinal ? -ms : ms) / FUNDIDO))
    canvas.style.visibility = 'visible'
    canvas.style.opacity = opacidad
    if (!alFinal) avanzar(ms)
    else if (opacidad === 0) terminar()
  }

  return {
    cargar,
    /** Va a la laptop o regresa al personaje. Sin `animar`, cambia directo. */
    ir(haciaAdentro, animar) {
      const enCamino = raf !== 0 || reloj !== 0
      if (haciaAdentro === destino && (!enCamino || animar)) return
      destino = haciaAdentro
      if (!animar) {
        detener()
        reloj = setTimeout(() => {
          reloj = 0
          terminar()
        }, SALTO)
        return
      }
      clearTimeout(reloj)
      reloj = 0
      if (paso === 0) pose.lista = false
      pose.posar = true
      cargar()
      if (raf) return
      inicio = performance.now()
      anterior = undefined
      // Al salir de la laptop el video ya tiene el color de la pantalla: no hace falta fundirlo.
      opacidad = paso === 0 ? 0 : 1
      raf = requestAnimationFrame(cuadro)
    },
    cerrar: detener,
  }
}
