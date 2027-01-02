import { useEffect, useEffectEvent, useState } from 'react'
import { telon } from '../telon.js'
import { crearBiblioteca, descargar, descargarTodos } from './biblioteca.js'
import { MIRADA } from './pista.js'

const DE_PASO = 250 // ms antes de descargar el movimiento pedido
const DESPUES = 1000 // ms para adelantar el que sigue; deja pasar primero lo que se ve

const avisar = (error) => console.error(error)

/**
 * Descarga lo que hace falta y nada más: el reposo, el movimiento pedido, el giro si hay
 * cursor y los nombres de `proximos`. Al tenerlo listo, anota el pedido en
 * `memoria.pendiente`.
 */
export default function useMovimientos({
  total, clips, mirada, peticion, proximos, reproduciendo, hayCursor, memoriaRef,
}) {
  const [reposo, setReposo] = useState([])
  const [biblioteca] = useState(() => crearBiblioteca({ ...clips, [MIRADA]: mirada }))
  const activo = reproduciendo && reposo.length === total
  const reposoListo = reposo.length === total
  const adelantar = proximos.join()

  // Reposo: el primer frame se muestra de inmediato; el resto llega después.
  useEffect(() => {
    let cancelado = false
    async function cargar() {
      const primero = await descargar('frames', 0)
      if (cancelado) return
      setReposo([primero])
      const todos = await descargarTodos('frames', total)
      if (!cancelado) setReposo(todos)
    }
    cargar().catch(avisar)
    return () => {
      cancelado = true
    }
  }, [total])

  // Es un evento para que reanudar la animación no repita una petición vieja.
  const atender = useEffectEvent(({ nombre, luego }) => {
    if (!reproduciendo) return undefined
    const memoria = memoriaRef.current
    let vigente = true
    const pedir = () =>
      biblioteca
        .cargar(nombre, { priority: 'high' })
        .then(() => telon) // que no empiece detrás de la pantalla de carga
        .then(() => {
          if (!vigente) return undefined
          memoria.pendiente = nombre
          memoria.luego = luego
          return luego && biblioteca.cargar(luego, { priority: 'low' })
        })
        .catch(avisar)
    // Si enseguida llega otra petición, la anterior no se descarga.
    const espera = setTimeout(pedir, biblioteca.archivos(nombre) ? 0 : DE_PASO)
    return () => {
      clearTimeout(espera)
      vigente = false
      memoria.luego = null
      memoria.pendiente = null // si llega otra antes de que empiece, gana la última
    }
  })

  useEffect(() => {
    if (!peticion || !reposoListo) return undefined
    return atender(peticion)
  }, [peticion, reposoListo])

  useEffect(() => {
    if (activo && hayCursor) biblioteca.cargar(MIRADA, { priority: 'low' }).catch(avisar)
  }, [activo, hayCursor, biblioteca])

  useEffect(() => {
    if (!activo || !adelantar || navigator.connection?.saveData) return undefined
    const espera = setTimeout(() => {
      for (const nombre of adelantar.split(',')) {
        biblioteca.cargar(nombre, { priority: 'low' }).catch(avisar)
      }
    }, DESPUES)
    return () => clearTimeout(espera)
  }, [activo, adelantar, biblioteca])

  return { reposo, biblioteca }
}
