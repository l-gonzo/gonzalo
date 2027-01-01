import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { crearCamara } from '../personaje/camara.js'

// Lo que se ve dentro de la laptop: el contenido, las secciones y el avance.
const capas = () => [...document.querySelectorAll('[data-laptop]')]

/**
 * Mueve la cámara entre el personaje y la pantalla de su laptop, donde se ven las
 * secciones. `cerca` dice de qué lado está: es cuando toca cambiar el contenido.
 */
export default function useCamara({ adentro, animar, cargada, alVolver }) {
  const [cerca, setCerca] = useState(adentro)
  const canvasRef = useRef(null)
  const poseRef = useRef({ posar: adentro, lista: false })
  const camaraRef = useRef(null)

  const volver = useEffectEvent(() => alVolver())
  const crear = useEffectEvent(() =>
    crearCamara({
      canvas: canvasRef.current,
      capas,
      escenario: document.querySelector('.escenario canvas'),
      fundido: document.querySelector('.fundido'),
      pose: poseRef.current,
      adentro,
      alCercar: setCerca,
      alLlegar: (dentro) => !dentro && volver(),
    }),
  )

  useEffect(() => {
    const camara = crear()
    camaraRef.current = camara
    return () => camara.cerrar()
  }, [])

  useEffect(() => {
    camaraRef.current.ir(adentro, animar)
  }, [adentro, animar])

  // Se descarga después del reposo, que es lo primero que se ve.
  useEffect(() => {
    if (cargada && animar) camaraRef.current.cargar()
  }, [cargada, animar])

  return { cerca, canvasRef, poseRef }
}

/**
 * Al volver a Inicio, nada queda acomodado dentro de la laptop. `enInicio` también espera a
 * la cámara: puede regresar antes de que se haya montado la sección.
 */
export function useCapasLibres(enInicio) {
  useLayoutEffect(() => {
    if (enInicio) for (const capa of capas()) capa.removeAttribute('style')
  }, [enInicio])
}
