export const REPOSO = 'reposo'
export const MIRADA = 'mirada'

const REINTENTO = 250 // ms para volver a decodificar un frame que falló

/**
 * Una secuencia en curso: decodifica unos cuantos frames alrededor del actual y
 * suelta los demás. `posicion` es el frame actual, con decimales. `ciclico` la
 * recorre 0→final→0 sin parar.
 */
export function crearPista(nombre, archivos, { ciclico = false, posicion } = {}) {
  const ultimo = archivos.length - 1
  const ciclo = Math.max(1, ultimo * 2)
  const indiceDe = (paso) => {
    if (!ciclico) return paso
    const p = paso % ciclo
    return p > ultimo ? ciclo - p : p
  }
  const listos = new Map() // paso → ImageBitmap, o null mientras se decodifica
  let abierta = true

  return {
    nombre,
    // El reposo empieza una vuelta adelante para poder retroceder.
    posicion: posicion ?? (ciclico ? ciclo : 0),
    ritmo: 1, // frames que avanza respecto a la velocidad normal; negativo, retrocede
    velocidad: 0, // solo en la mirada, en frames por segundo
    ultimo,
    pedir(paso) {
      if (listos.has(paso) || paso < 0 || (!ciclico && paso > ultimo)) return
      listos.set(paso, null)
      createImageBitmap(archivos[indiceDe(paso)])
        .then((bitmap) => {
          if (abierta && listos.has(paso)) listos.set(paso, bitmap)
          else bitmap.close()
        })
        .catch((error) => {
          console.error(error)
          // Se olvida para volver a pedirlo; si no, la pista lo esperaría siempre.
          setTimeout(() => listos.get(paso) === null && listos.delete(paso), REINTENTO)
        })
    },
    frame: (paso) => listos.get(paso),
    /** Paso ya decodificado más próximo, o undefined. */
    cercano(paso, margen) {
      let mejor
      for (const [otro, bitmap] of listos) {
        const lejos = Math.abs(otro - paso)
        if (bitmap && lejos <= margen && !(lejos >= Math.abs(mejor - paso))) mejor = otro
      }
      return mejor
    },
    soltarFuera(desde, hasta) {
      for (const [paso, bitmap] of listos) {
        if (paso < desde || paso > hasta) {
          bitmap?.close()
          listos.delete(paso)
        }
      }
    },
    /** Frames que faltan para la pose base: el inicio o el final, el más próximo. */
    haciaPoseBase() {
      const p = this.posicion % ultimo
      return p < ultimo / 2 ? -p : ultimo - p
    },
    cerrar() {
      abierta = false
      listos.forEach((bitmap) => bitmap?.close())
      listos.clear()
    },
  }
}
