import Trazo from '../componentes/Trazo.jsx'

export default function SobreMi({ parrafos: [entrada, ...resto], enfoque, idiomas }) {
  return (
    <>
      <p className="entrada">{entrada}</p>
      {resto.map((texto) => (
        <p key={texto}>{texto}</p>
      ))}
      <div className="enfoque">
        <Trazo />
        <ul>
          {enfoque.map((nombre) => (
            <li key={nombre}>{nombre}</li>
          ))}
        </ul>
      </div>
      <p className="idiomas">
        <strong>{idiomas.etiqueta}</strong> {idiomas.valor}
      </p>
    </>
  )
}
