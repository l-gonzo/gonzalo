import { useEffect, useRef } from 'react'

/**
 * El cursor de Inicio: los corchetes de la sudadera del personaje. Sobre algo que se puede
 * tocar se abren y forman `</>`. Solo con ratón; el punto del centro es el que apunta.
 */
export default function Cursor() {
  const ref = useRef(null)

  useEffect(() => {
    const raiz = document.documentElement
    const cursor = ref.current
    const quitar = () => delete raiz.dataset.cursor
    const mover = (e) => {
      if (e.pointerType !== 'mouse') return quitar()
      if (!raiz.dataset.cursor) raiz.dataset.cursor = 'propio'
      cursor.style.translate = `${e.clientX}px ${e.clientY}px`
      const sobre = String(Boolean(e.target.closest?.('a, button:not(:disabled)')))
      if (cursor.dataset.sobre !== sobre) cursor.dataset.sobre = sobre
      return undefined
    }
    const presionar = () => (cursor.dataset.presiona = true)
    const soltar = () => (cursor.dataset.presiona = false)
    window.addEventListener('pointermove', mover)
    window.addEventListener('pointerdown', presionar)
    window.addEventListener('pointerup', soltar)
    raiz.addEventListener('pointerleave', quitar)
    return () => {
      quitar()
      window.removeEventListener('pointermove', mover)
      window.removeEventListener('pointerdown', presionar)
      window.removeEventListener('pointerup', soltar)
      raiz.removeEventListener('pointerleave', quitar)
    }
  }, [])

  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <svg viewBox="-32 -32 64 64" width="64" height="64">
        {['cursor-borde', 'cursor-trazo'].map((capa) => (
          <g key={capa} className={capa}>
            <path className="cursor-izquierdo" d="M-7-7-14 0l7 7" />
            <path className="cursor-centro" d="M0 0 0 0" />
            <path className="cursor-barra" d="M3.5-9-3.5 9" />
            <path className="cursor-derecho" d="M7-7 14 0 7 7" />
          </g>
        ))}
      </svg>
    </div>
  )
}
