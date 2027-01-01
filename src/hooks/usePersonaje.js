import { useState } from 'react'

const AL_LLEGAR = 'saludo' // en Inicio, cada vez que se le ve

// Movimientos que hace, por turnos, al hacer clic en él.
const AL_TOCAR = ['pulgar', 'saludo', 'teclear']

/** Qué movimiento se le pide al personaje y cuáles conviene ir descargando. */
export default function usePersonaje(visible) {
  // Cada petición es un objeto nuevo: así se puede repetir el mismo movimiento.
  const [peticion, setPeticion] = useState(() => (visible ? { nombre: AL_LLEGAR } : null))
  const [toques, setToques] = useState(0)
  const [cerca, setCerca] = useState(false) // el cursor pasó por encima: quizá haga clic
  const alTocar = AL_TOCAR[toques % AL_TOCAR.length]

  return {
    peticion,
    proximos: cerca ? [alTocar] : [],
    saludar: () => setPeticion({ nombre: AL_LLEGAR }),
    acercarse: () => setCerca(true),
    tocar() {
      setPeticion({ nombre: alTocar })
      setToques(toques + 1)
    },
  }
}
