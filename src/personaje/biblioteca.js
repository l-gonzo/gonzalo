import { carpetaBase } from './version.js'

const INTENTOS = 4

const rutaFrame = (carpeta, i) =>
  `${carpetaBase}${carpeta}/frame_${String(i + 1).padStart(4, '0')}.webp`

// Un movimiento necesita todos sus frames: una falla de red momentánea se reintenta.
export async function descargar(carpeta, i, opciones, intentos = INTENTOS) {
  const ruta = rutaFrame(carpeta, i)
  try {
    const respuesta = await fetch(ruta, opciones)
    if (!respuesta.ok) throw new Error(`No se pudo cargar ${ruta}`)
    return await respuesta.blob()
  } catch (error) {
    if (intentos <= 1) throw error
    await new Promise((listo) => setTimeout(listo, 3000 / intentos))
    return descargar(carpeta, i, opciones, intentos - 1)
  }
}

export const descargarTodos = (carpeta, total, opciones) =>
  Promise.all(Array.from({ length: total }, (_, i) => descargar(carpeta, i, opciones)))

/** Los movimientos descargados. Cada uno se pide una vez; si falla, se puede reintentar. */
export function crearBiblioteca(clips) {
  const descargas = new Map() // nombre → promesa
  const listos = new Map() // nombre → archivos

  return {
    archivos: (nombre) => listos.get(nombre),
    cargar(nombre, opciones) {
      if (!descargas.has(nombre)) {
        const promesa = descargarTodos(`clips/${nombre}`, clips[nombre].total, opciones)
        descargas.set(nombre, promesa)
        promesa.then(
          (archivos) => listos.set(nombre, archivos),
          () => descargas.delete(nombre),
        )
      }
      return descargas.get(nombre)
    },
  }
}
