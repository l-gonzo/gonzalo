import { useState } from 'react'

// La primera vez que se ve Inicio escribe sus letras y luego saluda; después, ya están
// escritas y solo saluda.
const AL_LLEGAR = { nombre: 'teclear', luego: 'saludo' }
const AL_VOLVER = { nombre: 'saludo' }

// Movimientos que hace, por turnos, al hacer clic en él.
const AL_TOCAR = ['pulgar', 'saludo', 'teclear']

/** Qué movimiento se le pide al personaje y cuáles conviene ir descargando. */
export default function usePersonaje(visible) {
  // Cada petición es un objeto nuevo: así se puede repetir el mismo movimiento.
  const [peticion, setPeticion] = useState(() => (visible ? AL_LLEGAR : null))
  const [toques, setToques] = useState(0)
  const [cerca, setCerca] = useState(false) // el cursor pasó por encima: quizá haga clic
  const [visto, setVisto] = useState(visible)
  const [escribe, setEscribe] = useState(true) // hasta que se sale de Inicio
  if (visible && !visto) setVisto(true)
  if (!visible && visto && escribe) setEscribe(false)
  const alTocar = AL_TOCAR[toques % AL_TOCAR.length]

  return {
    peticion,
    escribe,
    proximos: cerca ? [alTocar] : [],
    llegar: () => setPeticion({ ...(escribe ? AL_LLEGAR : AL_VOLVER) }),
    saludar: () => setPeticion({ ...AL_VOLVER }),
    acercarse: () => setCerca(true),
    tocar() {
      setPeticion({ nombre: alTocar })
      setToques(toques + 1)
    },
  }
}
