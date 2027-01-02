import { useEffect, useState } from 'react'
import Controles from './componentes/Controles.jsx'
import Cursor from './componentes/Cursor.jsx'
import Dock from './componentes/Dock.jsx'
import Laptop from './componentes/Laptop.jsx'
import Sistema from './componentes/Sistema.jsx'
import Ventana from './componentes/Ventana.jsx'
import useCamara, { useCapasLibres } from './hooks/useCamara.js'
import useNavegacion from './hooks/useNavegacion.js'
import usePersonaje from './hooks/usePersonaje.js'
import { enLaptop, useRelevo, useSeccion } from './hooks/useSeccion.js'
import { prefiereSinMovimiento } from './pantalla.js'
import { guardarIdioma, leerIdioma } from './perfil/idioma.js'
import { perfiles } from './perfil/index.js'
import AnimacionFrames from './personaje/AnimacionFrames.jsx'
import clips from './personaje/datos/clips.json'
import frames from './personaje/datos/frames.json'
import mirada from './personaje/datos/mirada.json'
import { medidas } from './personaje/version.js'

export default function App() {
  const [minima, setMinima] = useState(false) // la ventana, guardada en el dock
  const [grandes, setGrandes] = useState({}) // por sección: si su ventana quedó agrandada
  const [idioma, setIdioma] = useState(leerIdioma)
  const [reproduciendo, setReproduciendo] = useState(() => !prefiereSinMovimiento())
  const [cargada, setCargada] = useState(false) // el reposo del personaje
  const { actual, mostrada, setMostrada, sentido, mover } = useSeccion()
  const adentro = enLaptop(actual)
  const animar = reproduciendo && !prefiereSinMovimiento()
  const personaje = usePersonaje(!adentro)
  const { cerca, canvasRef, poseRef } = useCamara({
    adentro,
    animar,
    cargada,
    alVolver: personaje.llegar,
  })
  // De regreso a Inicio el contenido no se desvanece: se aleja junto con la laptop.
  const sale = actual !== mostrada && (adentro || !animar)
  const dentro = enLaptop(mostrada)
  const perfil = perfiles[idioma]
  const { interfaz } = perfil

  useNavegacion(mover)
  useRelevo({ actual, mostrada, setMostrada, cerca })
  useCapasLibres(!dentro && !cerca)

  useEffect(() => {
    document.documentElement.lang = idioma
  }, [idioma])

  const cambiarIdioma = () => {
    const otro = idioma === 'es' ? 'en' : 'es'
    setIdioma(otro)
    guardarIdioma(otro)
  }

  const controles = (
    <Controles
      interfaz={interfaz}
      idioma={idioma}
      cambiarIdioma={cambiarIdioma}
      reproduciendo={reproduciendo}
      alternar={() => setReproduciendo((valor) => !valor)}
    />
  )
  const panel = (
    <main
      key={mostrada.id}
      className={`panel panel--${mostrada.id}`}
      data-sale={sale}
    >
      {mostrada.contenido({
        ...perfil,
        animado: reproduciendo,
        escribe: personaje.escribe,
        alEscribirSolas: personaje.saludar,
      })}
    </main>
  )

  return (
    <div
      className="pantalla"
      data-seccion={mostrada.id}
      style={{ '--sentido': sentido }}
      data-vista={cerca ? 'laptop' : 'personaje'}
    >
      {dentro ? (
        <>
          <div className="paisaje" data-laptop />
          <Sistema perfil={perfil} idioma={idioma}>
            {controles}
          </Sistema>
        </>
      ) : (
        controles
      )}

      <div className="monitor" data-laptop>
        {dentro ? (
          <Ventana
            key={mostrada.id}
            titulo={mostrada.nombre(perfil)}
            interfaz={interfaz}
            sale={sale}
            minima={minima}
            setMinima={setMinima}
            grande={Boolean(grandes[mostrada.id])}
            setGrande={(grande) => setGrandes({ ...grandes, [mostrada.id]: grande })}
          >
            {panel}
          </Ventana>
        ) : (
          panel
        )}
      </div>

      {dentro && <Dock perfil={perfil} actual={actual} alElegir={() => setMinima(false)} />}

      <div className="escenario" inert={cerca}>
        <AnimacionFrames
          {...frames}
          {...medidas}
          clips={clips}
          mirada={mirada}
          peticion={personaje.peticion}
          proximos={personaje.proximos}
          reproduciendo={reproduciendo && !cerca}
          poseRef={poseRef}
          alCargar={() => setCargada(true)}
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
        <Laptop
          texto={interfaz.abrirLaptop}
          abierta={adentro}
          cerca={cerca}
          escrita={!personaje.escribe}
        />
      </div>

      <div className="fundido" aria-hidden="true" />
      <canvas className="camara" ref={canvasRef} aria-hidden="true" />
      {!dentro && <Cursor />}
    </div>
  )
}
