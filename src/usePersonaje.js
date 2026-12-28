import { useState } from 'react'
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

// Movimientos que hace, por turnos, al hacer clic en él.
export const AL_TOCAR = ['pulgar', 'saludo', 'teclear']

const peticionDe = (id) => (GESTOS[id] ? { nombre: GESTOS[id] } : null)

/** Qué movimiento se le pide al personaje y cuáles conviene ir descargando. */
export default function usePersonaje(idInicial) {
  const [id, setId] = useState(idInicial)
  // Cada petición es un objeto nuevo: así se puede repetir el mismo movimiento.
  const [peticion, setPeticion] = useState(() => peticionDe(idInicial))
  const [toques, setToques] = useState(0)
  const [cerca, setCerca] = useState(false) // el cursor pasó por encima: quizá haga clic
  const alTocar = AL_TOCAR[toques % AL_TOCAR.length]
  const siguiente = secciones[secciones.findIndex((s) => s.id === id) + 1]

  return {
    peticion,
    proximos: [GESTOS[siguiente?.id], cerca && alTocar].filter(Boolean),
    abrirSeccion(seccion) {
      setId(seccion.id)
      setPeticion(peticionDe(seccion.id))
    },
    acercarse: () => setCerca(true),
    tocar() {
      setPeticion({ nombre: alTocar })
      setToques(toques + 1)
    },
  }
}
