import iconos from './iconos.json'

// Logotipos de Simple Icons (CC0). Siempre van junto a un nombre, por eso se
// ocultan a los lectores de pantalla.
export default function Icono({ id }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={iconos[id]} />
    </svg>
  )
}
