import { useEffect, useEffectEvent, useLayoutEffect, useState } from 'react'
import { secciones } from './Secciones.jsx'

const SALIDA = 170 // ms que tarda en irse una sección; igual que en estilos/panel.css

export const leerSeccion = () => {
  const id = window.location.hash.slice(1)
  return secciones.find((s) => s.id === id) ?? secciones[0]
}

export const prefiereSinMovimiento = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * La sección activa, que vive en la URL (#contact): funcionan "atrás" y los enlaces
 * directos. `mostrada` es la que está en pantalla: va un momento detrás de `actual`,
 * mientras sale la anterior. `alSalir` se llama justo antes de reemplazarla.
 */
export function useSeccion({ alCambiar, alSalir }) {
  const [actual, setActual] = useState(leerSeccion)
  const [mostrada, setMostrada] = useState(actual)
  const [sentido, setSentido] = useState(1)
  const indice = secciones.indexOf(actual)

  const mostrar = (seccion) => {
    if (seccion === actual) return
    setSentido(secciones.indexOf(seccion) > indice ? 1 : -1)
    setActual(seccion)
    alCambiar(seccion)
  }

  // Al desplazarse se reemplaza la entrada del historial: "atrás" no recorre cada
  // sección por la que se pasó. Los enlaces del menú sí agregan una.
  const mover = (paso) => {
    const seccion = secciones[indice + paso]
    if (!seccion) return
    window.history.replaceState(null, '', `#${seccion.id}`)
    mostrar(seccion)
  }

  useEffect(() => {
    const alCambiarHash = () => mostrar(leerSeccion())
    window.addEventListener('hashchange', alCambiarHash)
    return () => window.removeEventListener('hashchange', alCambiarHash)
  })

  const reemplazar = useEffectEvent(() => {
    alSalir()
    setMostrada(actual)
  })

  useEffect(() => {
    if (actual === mostrada) return undefined
    const espera = setTimeout(() => reemplazar(), prefiereSinMovimiento() ? 0 : SALIDA)
    return () => clearTimeout(espera)
  }, [actual, mostrada])

  return { actual, mostrada, sentido, indice, mover }
}

/**
 * En vertical el personaje cambia de tamaño y lugar entre secciones amplias y las
 * demás: va de uno a otro sin salto. `lugarRef` guarda dónde estaba antes del cambio.
 */
export function useTraslado(escenarioRef, lugarRef, mostrada) {
  useLayoutEffect(() => {
    const canvas = escenarioRef.current.querySelector('canvas')
    const antes = lugarRef.current
    const ahora = canvas.getBoundingClientRect()
    if (!antes?.width || !ahora.width || prefiereSinMovimiento()) return undefined
    const dx = antes.left - ahora.left
    const dy = antes.top - ahora.top
    if (Math.abs(dx) + Math.abs(dy) + Math.abs(antes.width - ahora.width) < 2) return undefined
    const cambio = canvas.animate(
      [
        {
          transformOrigin: '0 0',
          transform: `translate(${dx}px, ${dy}px) scale(${antes.width / ahora.width})`,
        },
        { transformOrigin: '0 0', transform: 'none' },
      ],
      { duration: 620, easing: 'cubic-bezier(0.3, 0.7, 0.2, 1)' },
    )
    return () => cambio.cancel()
  }, [escenarioRef, lugarRef, mostrada])
}
