import Icono from '../componentes/Icono.jsx'

export default function Tecnologias({ lista }) {
  return (
    <ul className="tecnologias">
      {lista.map(([icono, nombre]) => (
        <li key={nombre} title={nombre}>
          <Icono id={icono} />
          <span>{nombre}</span>
        </li>
      ))}
    </ul>
  )
}
