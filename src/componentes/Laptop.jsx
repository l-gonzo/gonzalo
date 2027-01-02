/**
 * La laptop del personaje es la entrada: brilla y una nota a mano invita a abrirla. Al
 * abrirla (`abierta`) se quita al instante, para que no se vea sobre el video; de regreso,
 * vuelve cuando la cámara ya no está `cerca`, y ya `escrita`.
 */
export default function Laptop({ texto, abierta, cerca, escrita }) {
  if (abierta || cerca) return null
  return (
    <a className="laptop" href="#about" data-escrita={escrita}>
      <span className="nota">
        {texto}
        <svg viewBox="0 0 90 50" aria-hidden="true">
          <path pathLength="1" d="M4 8C16 36 46 44 80 32" />
          <path pathLength="1" d="M66 22 81 32 69 45" />
        </svg>
      </span>
    </a>
  )
}
