import { useState, useSyncExternalStore } from 'react'
import { secciones } from './Secciones.jsx'

// Movimiento del personaje al abrir cada sección. En las que no están, solo
// sigue el cursor.
export const GESTOS = {
  home: 'saludo',
  about: 'asentir',
  experience: 'teclear',
  projects: 'pulgar',
  education: 'lentes',
  skills: 'senalar',
  contact: 'pulgar',
}

// En vertical el contenido queda debajo del personaje, no a su lado.
const GESTOS_VERTICAL = { ...GESTOS, skills: 'senalarAbajo' }

// Igual que "Teléfono y tableta en vertical" en src/estilos.
const vertical = window.matchMedia(
  '(orientation: portrait), (max-width: 760px) and (min-height: 481px)',
)
const alGirarPantalla = (avisar) => {
  vertical.addEventListener('change', avisar)
  return () => vertical.removeEventListener('change', avisar)
}

// Movimientos que hace, por turnos, al hacer clic en él.
export const AL_TOCAR = ['pulgar', 'saludo', 'teclear']

const peticionDe = (nombre) => (nombre ? { nombre } : null)

/** Qué movimiento se le pide al personaje y cuáles conviene ir descargando. */
export default function usePersonaje(idInicial) {
  const gestos = useSyncExternalStore(alGirarPantalla, () => vertical.matches)
    ? GESTOS_VERTICAL
    : GESTOS
  const [id, setId] = useState(idInicial)
  // Cada petición es un objeto nuevo: así se puede repetir el mismo movimiento.
  const [peticion, setPeticion] = useState(() => peticionDe(gestos[idInicial]))
  const [toques, setToques] = useState(0)
  const [cerca, setCerca] = useState(false) // el cursor pasó por encima: quizá haga clic
  const alTocar = AL_TOCAR[toques % AL_TOCAR.length]
  const siguiente = secciones[secciones.findIndex((s) => s.id === id) + 1]

  return {
    peticion,
    proximos: [gestos[siguiente?.id], cerca && alTocar].filter(Boolean),
    abrirSeccion(seccion) {
      setId(seccion.id)
      setPeticion(peticionDe(gestos[seccion.id]))
    },
    acercarse: () => setCerca(true),
    tocar() {
      setPeticion({ nombre: alTocar })
      setToques(toques + 1)
    },
  }
}
