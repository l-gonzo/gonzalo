import { useEffect, useRef, useState } from 'react'
import { leerIdioma } from '../perfil/idioma.js'
import { perfiles } from '../perfil/index.js'
import { abrirTelon } from '../telon.js'
import { enLaptop, leerSeccion } from '../hooks/useSeccion.js'
import { prefiereSinMovimiento } from '../pantalla.js'
import clips from '../personaje/datos/clips.json'
import { total } from '../personaje/datos/frames.json'
import '../estilos/carga.css'

const MINIMO = 1500 // ms: alcanza a escribirse la firma aunque todo esté en caché
const MAXIMO = 6000 // ms: con internet lento se entra igual; el resto sigue cargando
const TELON = 800 // ms que tarda en levantarse; igual que en estilos/carga.css

// Pantalla de carga. El avance es real: cuenta los frames descargados. En Inicio también
// espera los del tecleo, que es lo primero que hace el personaje.
export default function Carga() {
  const [avance, setAvance] = useState(0)
  const [fase, setFase] = useState('cargando') // → 'saliendo' → 'fuera'
  const cargados = useRef(new Set())

  useEffect(() => {
    const raiz = document.documentElement
    raiz.dataset.cargando = '' // detiene las animaciones de entrada hasta que se vean
    const teclea = !enLaptop(leerSeccion()) && !prefiereSinMovimiento()
    const faltan = total + (teclea ? clips.teclear.total : 0)
    const observador = new PerformanceObserver((lista) => {
      for (const { name } of lista.getEntries()) {
        if (/\/(frames|teclear)\/frame_/.test(name)) cargados.current.add(name)
      }
    })
    observador.observe({ type: 'resource', buffered: true })

    const inicio = performance.now()
    let salida
    const reloj = setInterval(() => {
      const tiempo = performance.now() - inicio
      const real = cargados.current.size / faltan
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
