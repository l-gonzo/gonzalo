import completa from './datos/frames.json'
import medidasLigera from './datos/ligera.json'

const TELEFONO = 600 // px del lado corto de la pantalla; las tabletas usan la completa

// En un teléfono, o con el ahorro de datos activado, basta la copia reducida de los
// frames (`npm run ligera`): pesa menos de la mitad.
const usaLigera = () =>
  Math.min(window.screen.width, window.screen.height) <= TELEFONO ||
  navigator.connection?.saveData === true

const ligera = usaLigera()

export const medidas = ligera ? medidasLigera : completa
export const carpetaBase = `${import.meta.env.BASE_URL}${ligera ? 'ligera/' : ''}`
