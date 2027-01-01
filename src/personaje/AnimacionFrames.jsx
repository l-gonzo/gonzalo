import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useCursor } from './cursor.js'
import { ORILLA } from './lienzo.js'
import { crearMemoria, iniciarMotor } from './motor.js'
import { alAvanzar } from './tecleo.js'
import useMovimientos from './useMovimientos.js'

// Ancho del personaje en píxeles físicos, sin pasar de la resolución del frame.
function useAnchoFisico(canvasRef, maximo) {
  const [ancho, setAncho] = useState(null)
  useEffect(() => {
    const canvas = canvasRef.current
    const medir = () => {
      const fisico = (canvas.clientWidth / (1 + ORILLA)) * window.devicePixelRatio
      const nuevo = Math.min(maximo, Math.round(fisico))
      if (nuevo > 0) setAncho(nuevo)
    }
    const observador = new ResizeObserver(medir)
    observador.observe(canvas)
    window.addEventListener('resize', medir) // cambios de zoom o de monitor
    return () => {
      observador.disconnect()
      window.removeEventListener('resize', medir)
    }
  }, [canvasRef, maximo])
  return ancho
}

/**
 * Personaje en un <canvas>: respira en reposo y, cuando recibe una `peticion`
 * ({ nombre, luego }), hace ese movimiento una vez, después el de `luego` y vuelve al reposo. Entre un
 * movimiento y otro, voltea para seguir el cursor (`mirada`). `proximos` son los
 * movimientos que conviene ir descargando. `poseRef` lo lleva a la pose base para que
 * empiece la transición (camara.js) y `alCargar` avisa que el reposo ya está completo.
 *
 * Cada frame se decodifica fuera del hilo principal y el canvas lo reescala al
 * número de píxeles físicos que ocupa en pantalla, así se ve nítido en cualquier
 * monitor. Reescalar en createImageBitmap da el mismo resultado, pero es lento y
 * los giros se ven a saltos. Solo hay unos cuantos frames decodificados en memoria a la vez.
 *
 * El reposo va de ida y vuelta porque su último frame no coincide con el
 * primero. Los movimientos empiezan y terminan en la pose del primer frame.
 */
export default function AnimacionFrames({
  total, fps, ancho, alto, clips, mirada, peticion, proximos, reproduciendo, descripcion,
  poseRef, alCargar,
}) {
  const canvasRef = useRef(null)
  const memoriaRef = useRef(null)
  memoriaRef.current ??= crearMemoria()
  const hayCursor = useCursor(memoriaRef)
  const anchoFisico = useAnchoFisico(canvasRef, ancho)
  const { reposo, biblioteca } = useMovimientos({
    total, clips, mirada, peticion, proximos, reproduciendo, hayCursor, memoriaRef,
  })

  const completo = reposo.length === total
  const avisar = useEffectEvent(() => alCargar())
  useEffect(() => {
    if (completo) avisar()
  }, [completo])

  useEffect(() => {
    if (!reposo.length || !anchoFisico) return undefined
    return iniciarMotor({
      canvas: canvasRef.current,
      memoria: memoriaRef.current,
      pose: poseRef.current,
      tamano: { ancho: anchoFisico, alto: Math.round((anchoFisico * alto) / ancho) },
      reposo,
      biblioteca,
      clips,
      mirada,
      fps,
      reproduciendo,
      alAvanzar,
    })
  }, [reposo, biblioteca, anchoFisico, reproduciendo, fps, ancho, alto, clips, mirada, poseRef])

  return (
    <canvas
      ref={canvasRef}
      width={Math.round(ancho * (1 + ORILLA))}
      height={alto}
      role="img"
      aria-label={descripcion}
    />
  )
}
