import { useEffect, useState } from 'react'
import { ORILLA } from './lienzo.js'

const ALCANCE = 0.4 // distancia al personaje, en anchos de ventana, para el giro completo
const ZONA_FRONTAL = 0.12 // parte de ese alcance en la que mira de frente

const tieneCursor = () => window.matchMedia('(any-hover: hover) and (any-pointer: fine)').matches

/** Posición del giro (0 a total - 1) que mira hacia `x`, en px de la ventana. */
export function giroHacia(x, canvas, { centro, total }) {
  const { left, width } = canvas.getBoundingClientRect()
  const medio = left + (width * (ORILLA + 0.5)) / (1 + ORILLA)
  const distancia = (x - medio) / (window.innerWidth * ALCANCE)
  const giro = (Math.min(1, Math.abs(distancia)) - ZONA_FRONTAL) / (1 - ZONA_FRONTAL)
  if (giro <= 0) return centro
  return distancia < 0 ? centro * (1 - giro) : centro + (total - 1 - centro) * giro
}

/**
 * Anota en `memoria.cursor` dónde y cuándo se movió. Solo ratón o lápiz: en pantallas
 * táctiles no hay nada que seguir. Devuelve si hay un cursor.
 */
export function useCursor(memoriaRef) {
  const [hayCursor, setHayCursor] = useState(tieneCursor)

  useEffect(() => {
    const memoria = memoriaRef.current
    const mover = (e) => {
      if (e.pointerType === 'touch') return
      memoria.cursor = { x: e.clientX, hora: performance.now() }
      setHayCursor(true) // un ratón conectado después de abrir la página
    }
    const salir = () => {
      memoria.cursor = null
    }
    window.addEventListener('pointermove', mover)
    document.documentElement.addEventListener('pointerleave', salir)
    return () => {
      window.removeEventListener('pointermove', mover)
      document.documentElement.removeEventListener('pointerleave', salir)
    }
  }, [memoriaRef])

  return hayCursor
}
