import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { secciones } from './Secciones.jsx'

const MOVIL = '(max-width: 760px)' // igual que en estilos/barra.css

export default function Barra({ perfil, idioma, actual, abierto, setAbierto, cambiarIdioma }) {
  const { interfaz } = perfil
  const menuRef = useRef(null)
  const botonRef = useRef(null)
  const [marca, setMarca] = useState(null)

  // El indicador se desliza hasta la sección activa.
  useLayoutEffect(() => {
    const menu = menuRef.current
    const medir = () => {
      const activo = menu.querySelector('[aria-current]')
      setMarca({ width: activo.offsetWidth, translate: `${activo.offsetLeft}px 0` })
    }
    medir()
    const observador = new ResizeObserver(medir)
    for (const enlace of menu.querySelectorAll('a')) observador.observe(enlace)
    return () => observador.disconnect()
  }, [actual, idioma])

  useEffect(() => {
    if (!abierto) return
    const alTeclear = (e) => {
      if (e.key !== 'Escape') return
      setAbierto(false)
      botonRef.current.focus()
    }
    const pantalla = window.matchMedia(MOVIL)
    const alCambiar = () => setAbierto(false)
    window.addEventListener('keydown', alTeclear)
    pantalla.addEventListener('change', alCambiar)
    return () => {
      window.removeEventListener('keydown', alTeclear)
      pantalla.removeEventListener('change', alCambiar)
    }
  }, [abierto, setAbierto])

  const indice = secciones.indexOf(actual)

  return (
    <header className="barra" data-abierto={abierto}>
      {/* En el inicio el nombre ya es el título. */}
      <a className="marca" href="#home" data-visible={indice > 0 || abierto}>
        {perfil.nombre}
      </a>

      <button
        type="button"
        className="idioma"
        aria-label={interfaz.cambiarIdioma}
        data-idioma={idioma}
        onClick={cambiarIdioma}
      >
        <span>EN</span>
        <span>ES</span>
      </button>

      <button
        ref={botonRef}
        type="button"
        className="abrir"
        aria-label={interfaz.menu}
        aria-expanded={abierto}
        aria-controls="menu"
        onClick={() => setAbierto(!abierto)}
      >
        <i />
        <i />
      </button>

      <nav ref={menuRef} id="menu" className="menu" aria-label={interfaz.secciones}>
        <span className="marcador" style={marca ?? undefined} aria-hidden="true" />
        {secciones.map(({ id, nombre }, i) => (
          <a
            key={id}
            href={`#${id}`}
            style={{ '--i': i }}
            aria-current={id === actual.id ? 'page' : undefined}
            onClick={() => setAbierto(false)}
          >
            {nombre(perfil)}
          </a>
        ))}
      </nav>
    </header>
  )
}
