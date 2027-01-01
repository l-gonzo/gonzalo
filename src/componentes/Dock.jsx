import { useRef } from 'react'
import { secciones } from '../secciones/index.jsx'
import Simbolo from './Simbolo.jsx'

const ALCANCE = 130 // px a cada lado del cursor en los que crecen los íconos
const CRECE = 0.42 // cuánto crece el que está debajo

/**
 * Las aplicaciones de la laptop: una por sección. Crecen al acercar el cursor y la abierta
 * lleva un punto. `alElegir` recupera la ventana si estaba minimizada.
 */
export default function Dock({ perfil, actual, alElegir }) {
  const ref = useRef(null)

  // Solo transforma: los lugares se miden sin crecer y una vez por cuadro.
  const agrandar = (x) => {
    const dock = ref.current
    const apps = [...dock.children]
    const lado = apps[0].offsetWidth
    const izquierda = dock.offsetLeft
    const extra = apps.map((app) => {
      const lejos = Math.min(1, Math.abs(x - izquierda - app.offsetLeft - lado / 2) / ALCANCE)
      return (CRECE * (Math.cos(lejos * Math.PI) + 1)) / 2
    })
    const total = extra.reduce((a, b) => a + b, 0)
    let antes = 0
    apps.forEach((app, i) => {
      app.style.translate = `${((antes + extra[i] / 2 - total / 2) * lado).toFixed(1)}px 0`
      app.firstElementChild.style.scale = 1 + extra[i]
      antes += extra[i]
    })
    dock.style.setProperty('--ensanche', 1 + (total * lado) / dock.offsetWidth)
  }

  return (
    <nav
      ref={ref}
      className="dock"
      data-laptop
      aria-label={perfil.interfaz.secciones}
      onPointerMove={(e) => e.pointerType === 'mouse' && agrandar(e.clientX)}
      onPointerLeave={() => agrandar(Infinity)}
    >
      {secciones.map(({ id, nombre }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={id === actual.id ? 'page' : undefined}
          onClick={alElegir}
        >
          <i>
            <Simbolo id={id} />
          </i>
          <span>{nombre(perfil)}</span>
        </a>
      ))}
    </nav>
  )
}
