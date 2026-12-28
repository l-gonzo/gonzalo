import { perfiles } from './perfil.js'

export const PRINCIPAL = 'en'

// El que eligió la persona con el botón; si no ha elegido, el principal.
export const leerIdioma = () => {
  try {
    const guardado = localStorage.getItem('idioma')
    if (Object.hasOwn(perfiles, guardado)) return guardado
  } catch {
    // Almacenamiento bloqueado: se usa el principal.
  }
  return PRINCIPAL
}

export const guardarIdioma = (idioma) => {
  try {
    localStorage.setItem('idioma', idioma)
  } catch {
    // Sin almacenamiento, el cambio dura hasta recargar.
  }
}
