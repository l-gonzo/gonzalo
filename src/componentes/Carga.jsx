import { useEffect, useRef, useState } from 'react'
import { leerIdioma } from '../perfil/idioma.js'
import { perfiles } from '../perfil/index.js'
import { abrirTelon } from '../telon.js'
import { total } from '../personaje/datos/frames.json'
import '../estilos/carga.css'

const MINIMO = 1500 // ms: alcanza a escribirse la firma aunque todo esté en caché
const MAXIMO = 6000 // ms: con internet lento se entra igual; el resto sigue cargando
const TELON = 800 // ms que tarda en levantarse; igual que en estilos/carga.css

// Pantalla de carga. El avance es real: cuenta los frames descargados.
export default function Carga() {
  const [avance, setAvance] = useState(0)
  const [fase, setFase] = useState('cargando') // → 'saliendo' → 'fuera'
  const cargados = useRef(new Set())

  useEffect(() => {
    const raiz = document.documentElement
    raiz.dataset.cargando = '' // detiene las animaciones de entrada hasta que se vean
    const observador = new PerformanceObserver((lista) => {
      for (const { name } of lista.getEntries()) {
        if (name.includes('/frames/frame_')) cargados.current.add(name)
      }
    })
    observador.observe({ type: 'resource', buffered: true })

    const inicio = performance.now()
    let salida
    const reloj = setInterval(() => {
      const tiempo = performance.now() - inicio
      const real = cargados.current.size / total
      const listo = tiempo >= MAXIMO || (real >= 1 && tiempo >= MINIMO)
      setAvance(listo ? 1 : Math.min(real, tiempo / MINIMO))
      if (!listo) return
      clearInterval(reloj)
      setTimeout(() => delete raiz.dataset.cargando, 250)
      setFase('saliendo')
      abrirTelon()
      salida = setTimeout(() => setFase('fuera'), TELON + 250)
    }, 60)

    return () => {
      clearInterval(reloj)
      clearTimeout(salida)
      observador.disconnect()
      delete raiz.dataset.cargando
    }
  }, [])

  if (fase === 'fuera') return null

  const { nombre, interfaz } = perfiles[leerIdioma()]
  const porcentaje = Math.round(avance * 100)
  const detener = (e) => e.stopPropagation() // sin cambiar de sección mientras carga
  return (
    <div
      className="carga"
      data-fase={fase}
      role="progressbar"
      aria-label={interfaz.cargando}
      aria-valuenow={porcentaje}
      onWheel={detener}
      onTouchStart={detener}
      onTouchEnd={detener}
    >
      <p style={{ '--avance': `${100 - porcentaje}%` }}>
        <span>{nombre}</span>
        <span>{nombre}</span>
      </p>
      <small>{porcentaje}%</small>
    </div>
  )
}
