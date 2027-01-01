import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { prefiereSinMovimiento } from '../pantalla.js'

const VISIBLE = 140 // px de la ventana que siempre quedan a la vista al arrastrarla

/**
 * La ventana de una sección. Rojo: la cierra y regresa a Inicio. Amarillo: la guarda en el
 * dock. Verde o doble clic en la barra: la agranda. Con el ratón se arrastra desde la barra.
 */
export default function Ventana({ titulo, interfaz, sale, minima, setMinima, children }) {
  const ref = useRef(null)
  const lugar = useRef([0, 0])
  const agarre = useRef(null)
  const [grande, setGrande] = useState(false)
  const antes = useRef(null)

  // El contenido se acomoda una sola vez, a su tamaño final; lo que se anima es la escala.
  useLayoutEffect(() => {
    const desde = antes.current
    antes.current = null
    if (!desde || prefiereSinMovimiento()) return
    const hasta = ref.current.getBoundingClientRect()
    const mover = `translate(${desde.x - hasta.x}px, ${desde.y - hasta.y}px)`
    const escala = `scale(${desde.width / hasta.width}, ${desde.height / hasta.height})`
    ref.current.animate(
      [
        { transformOrigin: '0 0', transform: `${mover} ${escala}` },
        { transformOrigin: '0 0', transform: 'none' },
      ],
      { duration: 320, easing: 'cubic-bezier(0.3, 0.8, 0.2, 1)' },
    )
  }, [grande])

  // La siguiente ventana se abre siempre a la vista.
  const recuperar = useEffectEvent(() => setMinima(false))
  useEffect(() => () => recuperar(), [])

  const poner = (x, y) => {
    lugar.current = [x, y]
    ref.current.style.translate = x || y ? `${x}px ${y}px` : ''
  }

  const alTomar = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || grande || e.target.closest('a, button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const [x, y] = lugar.current
    agarre.current = { x: e.clientX - x, y: e.clientY - y }
  }
  const alMover = (e) => {
    if (!agarre.current) return
    const { offsetWidth, offsetHeight } = ref.current
    const entre = (valor, menor, mayor) => Math.max(menor, Math.min(mayor, valor))
    const lado = offsetWidth - VISIBLE
    poner(
      entre(e.clientX - agarre.current.x, -lado, lado),
      entre(e.clientY - agarre.current.y, 0, offsetHeight - VISIBLE / 2),
    )
  }
  const alSoltar = () => {
    agarre.current = null
  }

  const agrandar = () => {
    antes.current = ref.current.getBoundingClientRect()
    poner(0, 0)
    setGrande(!grande)
  }
  const guardar = () => {
    setMinima(true)
    document.querySelector('.dock [aria-current]')?.focus({ preventScroll: true })
  }

  return (
    <section
      className="ventana"
      ref={ref}
      data-sale={sale}
      data-grande={grande}
      data-minima={minima}
      aria-labelledby="titulo"
    >
      <header
        className="titulo"
        onPointerDown={alTomar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        onDoubleClick={(e) => !e.target.closest('a, button') && agrandar()}
      >
        <div className="semaforo">
          <a className="cerrar" href="#home" aria-label={interfaz.cerrar} title={interfaz.cerrar} draggable="false">
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="m3.5 3.5 5 5M8.5 3.5l-5 5" />
            </svg>
          </a>
          <button type="button" className="minimizar" aria-label={interfaz.minimizar} title={interfaz.minimizar} onClick={guardar}>
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M3 6h6" />
            </svg>
          </button>
          <button
            type="button"
            className="agrandar"
            aria-label={interfaz.agrandar}
            title={interfaz.agrandar}
            aria-pressed={grande}
            onClick={agrandar}
          >
            <svg viewBox="0 0 12 12" aria-hidden="true">
              <path d="M6 3v6M3 6h6" />
            </svg>
          </button>
        </div>
        <h1 id="titulo">{titulo}</h1>
      </header>
      {children}
    </section>
  )
}
