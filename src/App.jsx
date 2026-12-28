import { useEffect, useRef, useState } from 'react'
import Barra from './componentes/Barra.jsx'
import Controles from './componentes/Controles.jsx'
import useNavegacion from './hooks/useNavegacion.js'
import usePersonaje from './hooks/usePersonaje.js'
import { leerSeccion, useSeccion, useTraslado } from './hooks/useSeccion.js'
import { prefiereSinMovimiento } from './pantalla.js'
import { guardarIdioma, leerIdioma } from './perfil/idioma.js'
import { perfiles } from './perfil/index.js'
import AnimacionFrames from './personaje/AnimacionFrames.jsx'
import clips from './personaje/datos/clips.json'
import frames from './personaje/datos/frames.json'
import mirada from './personaje/datos/mirada.json'
import { medidas } from './personaje/version.js'

// En vertical, estas secciones llevan al personaje al centro y el título debajo; en las
// demás, el título va a su lado.
const AMPLIAS = ['home', 'contact']

export default function App() {
  const [abierto, setAbierto] = useState(false)
  const [idioma, setIdioma] = useState(leerIdioma)
  const [reproduciendo, setReproduciendo] = useState(() => !prefiereSinMovimiento())
  const escenarioRef = useRef(null)
  const lugarRef = useRef(null)
  const personaje = usePersonaje(leerSeccion().id)
  const { actual, mostrada, sentido, indice, mover } = useSeccion({
    alCambiar: personaje.abrirSeccion,
    alSalir: () => {
      lugarRef.current = escenarioRef.current.querySelector('canvas').getBoundingClientRect()
    },
  })
  const perfil = perfiles[idioma]
  const { interfaz } = perfil

  useNavegacion(mover, !abierto)
  useTraslado(escenarioRef, lugarRef, mostrada)

  useEffect(() => {
    document.documentElement.lang = idioma
    document.title =
      actual.id === 'home' ? perfil.nombre : `${actual.nombre(perfil)} | ${perfil.nombre}`
  }, [actual, idioma, perfil])

  const cambiarIdioma = () => {
    const otro = idioma === 'es' ? 'en' : 'es'
    setIdioma(otro)
    guardarIdioma(otro)
  }

  return (
    <div
      className="pantalla"
      data-seccion={mostrada.id}
      data-amplia={AMPLIAS.includes(mostrada.id)}
    >
      <Barra
        perfil={perfil}
        idioma={idioma}
        actual={actual}
        abierto={abierto}
        setAbierto={setAbierto}
        cambiarIdioma={cambiarIdioma}
      />

      <main
        key={mostrada.id}
        className={`panel panel--${mostrada.id}`}
        style={{ '--sentido': sentido }}
        data-sale={actual !== mostrada}
        inert={abierto}
      >
        {mostrada.contenido({ ...perfil, animado: reproduciendo })}
      </main>

      <div className="escenario" ref={escenarioRef} inert={abierto}>
        <AnimacionFrames
          {...frames}
          {...medidas}
          clips={clips}
          mirada={mirada}
          peticion={personaje.peticion}
          proximos={personaje.proximos}
          reproduciendo={reproduciendo}
          descripcion={interfaz.personaje}
        />
        <button
          type="button"
          className="tocar"
          aria-label={interfaz.tocar}
          disabled={!reproduciendo}
          onPointerEnter={personaje.acercarse}
          onClick={personaje.tocar}
        />
      </div>

      <div className="fundido" aria-hidden="true" />

      <Controles
        perfil={perfil}
        indice={indice}
        reproduciendo={reproduciendo}
        alternar={() => setReproduciendo((valor) => !valor)}
        avanzar={() => mover(1)}
        inert={abierto}
      />
    </div>
  )
}
