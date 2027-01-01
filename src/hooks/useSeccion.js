import { useEffect, useEffectEvent, useState } from 'react'
import { prefiereSinMovimiento } from '../pantalla.js'
import { secciones } from '../secciones/index.jsx'

const SALIDA = 170 // ms que tarda en irse una sección; igual que en estilos/panel.css

export const leerSeccion = () => {
  const id = window.location.hash.slice(1)
  return secciones.find((s) => s.id === id) ?? secciones[0]
}

/** Inicio muestra al personaje; las demás secciones se ven en la pantalla de su laptop. */
export const enLaptop = (seccion) => seccion !== secciones[0]

/**
 * La sección activa, que vive en la URL (#contact): funcionan "atrás" y los enlaces
 * directos. `mostrada` es la que está en pantalla: va un momento detrás de `actual`,
 * mientras sale la anterior.
 */
export function useSeccion() {
  const [actual, setActual] = useState(leerSeccion)
  const [mostrada, setMostrada] = useState(actual)
  const [sentido, setSentido] = useState(1)
  const indice = secciones.indexOf(actual)

  const mostrar = (seccion) => {
    if (seccion === actual) return
    setSentido(secciones.indexOf(seccion) > indice ? 1 : -1)
    setActual(seccion)
  }

  // Al desplazarse se reemplaza la entrada del historial: "atrás" no recorre cada
  // sección por la que se pasó. Los enlaces del menú sí agregan una.
  // De lado solo se pasa entre las secciones de la laptop: no entra ni sale de ella.
  const mover = (paso, deLado = false) => {
    const seccion = secciones[indice + paso]
    if (!seccion || (deLado && !(enLaptop(actual) && enLaptop(seccion)))) return
    window.history.replaceState(null, '', `#${seccion.id}`)
    mostrar(seccion)
  }

  // Un solo registro: si se renovara en cada render, otro `hashchange` atendido antes
  // (el que cierra el menú) lo quitaría a medio evento.
  const alCambiarHash = useEffectEvent(() => mostrar(leerSeccion()))
  useEffect(() => {
    const alCambiar = () => alCambiarHash()
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  return { actual, mostrada, setMostrada, sentido, mover }
}

/**
 * Reemplaza la sección mostrada: entre dos de la laptop, en cuanto sale la anterior; para
 * ir a Inicio o venir de él, cuando la cámara llega a ese lado (`cerca`).
 */
export function useRelevo({ actual, mostrada, setMostrada, cerca }) {
  useEffect(() => {
    if (actual === mostrada || enLaptop(actual) !== cerca) return undefined
    const directo = prefiereSinMovimiento() || !enLaptop(actual) || !enLaptop(mostrada)
    const espera = setTimeout(() => setMostrada(actual), directo ? 0 : SALIDA)
    return () => clearTimeout(espera)
  }, [actual, mostrada, setMostrada, cerca])
}
