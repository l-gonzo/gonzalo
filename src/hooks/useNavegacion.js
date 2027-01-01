import { useEffect, useRef } from 'react'

const PASO = 40 // px de rueda que cuentan como un gesto
const PAUSA = 160 // ms sin eventos: puede ser otro gesto, si no viene perdiendo fuerza
const FIN = 500 // ms sin eventos: el gesto anterior ya terminó, con todo e inercia
const ESPERA = 700 // ms mínimos entre secciones si se gira la rueda sin parar
const DEDO = 50 // px que debe recorrer el dedo
const ORILLA = 24 // px a los lados donde el teléfono usa el gesto de "atrás"

const TECLAS = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }

const enPixeles = ({ deltaY, deltaMode }) => deltaY * ([1, 33, 400][deltaMode] ?? 1)

// Convierte los eventos de la rueda en gestos: `girar` devuelve 1 o -1 una sola vez
// por gesto, y 0 en los demás eventos.
function crearRueda() {
  let ultimo = -Infinity
  let cambio = -Infinity
  let previo = 0
  let suma = 0
  let usado = false

  const empiezaOtro = (fuerza, ahora) => {
    const pausa = ahora - ultimo
    // En un equipo lento la inercia llega con pausas: no cuenta como otro gesto.
    if (pausa > FIN || (pausa > PAUSA && fuerza >= previo)) return true
    // La inercia del trackpad va perdiendo fuerza; una rueda que sigue girando, no.
    return usado && ahora - cambio > ESPERA && fuerza >= 50 && fuerza >= previo
  }

  return {
    girar(delta, ahora, panelSeMueve) {
      const fuerza = Math.abs(delta)
      if (empiezaOtro(fuerza, ahora)) {
        suma = 0
        usado = false
      }
      ultimo = ahora
      previo = fuerza
      if (usado) return 0
      const recorre = panelSeMueve(Math.sign(delta))
      if (!recorre) suma += delta
      if (!recorre && Math.abs(suma) < PASO) return 0
      usado = true // al llegar al final del panel hace falta otro gesto para cambiar
      cambio = ahora
      return recorre ? 0 : Math.sign(suma)
    },
  }
}

// La página no se desplaza: rueda, trackpad, dedo y teclado cambian de sección,
// una por gesto. El dedo, hacia arriba o hacia la izquierda avanza. `mover` recibe 1
// (siguiente) o -1 (anterior) y si el gesto fue de lado.
export default function useNavegacion(mover) {
  const moverRef = useRef(mover)
  useEffect(() => {
    moverRef.current = mover
  })

  useEffect(() => {
    // En ventanas muy bajas el panel sí se desplaza: primero se recorre completo.
    const panelSeMueve = (sentido) => {
      const panel = document.querySelector('.panel')
      if (!panel) return false
      return sentido > 0
        ? panel.scrollTop + panel.clientHeight < panel.scrollHeight - 2
        : panel.scrollTop > 1
    }

    const rueda = crearRueda()
    const alGirar = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
      const sentido = rueda.girar(enPixeles(e), e.timeStamp, panelSeMueve)
      if (sentido) moverRef.current(sentido)
    }

    let toque = null
    const alTocar = (e) => {
      const zoom = (window.visualViewport?.scale ?? 1) > 1.01
      toque =
        e.touches.length === 1 && !zoom
          ? {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
              abajo: panelSeMueve(1),
              arriba: panelSeMueve(-1),
            }
          : null
      // En el elemento tocado y no en la ventana: si su sección se reemplaza a medio
      // gesto, el evento ya solo le llega a él.
      e.target.addEventListener('touchend', alSoltar, { passive: true, once: true })
    }
    const alSoltar = (e) => {
      if (!toque) return
      const dx = toque.x - e.changedTouches[0].clientX
      const dy = toque.y - e.changedTouches[0].clientY
      const ocupado = dy > 0 ? toque.abajo : toque.arriba
      const enOrilla = toque.x < ORILLA || toque.x > window.innerWidth - ORILLA
      toque = null
      // En diagonal no se sabe qué se quiso hacer: no cambia.
      const gesto = (largo, otro) => Math.abs(largo) > DEDO && Math.abs(largo) > Math.abs(otro) * 1.5
      if (gesto(dy, dx) && !ocupado) moverRef.current(Math.sign(dy))
      else if (gesto(dx, dy) && !enOrilla) moverRef.current(Math.sign(dx), true)
    }

    const alTeclear = (e) => {
      const sentido = TECLAS[e.key]
      if (!sentido || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      if (panelSeMueve(sentido)) return
      e.preventDefault()
      moverRef.current(sentido)
    }

    window.addEventListener('wheel', alGirar, { passive: true })
    window.addEventListener('touchstart', alTocar, { passive: true })
    window.addEventListener('keydown', alTeclear)
    return () => {
      window.removeEventListener('wheel', alGirar)
      window.removeEventListener('touchstart', alTocar)
      toque = null
      window.removeEventListener('keydown', alTeclear)
    }
  }, [])
}
