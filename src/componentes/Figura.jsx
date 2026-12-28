// Una clase minoritaria de menos de 1 %: 1 punto entre 120.
const PUNTOS = Array.from({ length: 120 }, (_, i) => [6 + (i % 12) * 8, 8 + Math.floor(i / 12) * 6.7])
const POSITIVO = 43

// Un dígito en la cuadrícula de 16x16 que usa USPS (0 = fondo, 9 = trazo).
const DIGITO = [
  '0000000000000000',
  '0000389999985000',
  '0004999999999300',
  '0008996444443000',
  '0009970000000000',
  '0029930000000000',
  '0049985300000000',
  '0069999998400000',
  '0037556899960000',
  '0000000027993000',
  '0000000003996000',
  '0000000002997000',
  '0043000007994000',
  '0089865799980000',
  '0038999999600000',
  '0000245531000000',
]

const FIGURAS = {
  telefono: (
    <>
      <g className="f-diapositiva">
        <rect className="f-fondo" x="38" y="16" width="54" height="36" rx="3" />
        <path className="f-linea" d="M46 26h24M46 33h34M46 40h28" />
      </g>
      <rect className="f-tinta" x="10" y="12" width="25" height="50" rx="5" />
      <path className="f-linea" d="M16 24h13M16 30h13M16 36h8" />
      <path pathLength="1" className="f-acento" d="M7 22v9M7 35v9" />
      <path pathLength="1" className="f-acento" d="M60 60h10m-4-4 4 4-4 4" />
    </>
  ),
  puntos: PUNTOS.map(([x, y], i) => (
    <circle
      key={i}
      className={i === POSITIVO ? 'f-punto' : 'f-gris'}
      cx={x}
      cy={y}
      r={i === POSITIVO ? 3.6 : 1.7}
    />
  )),
  digito: DIGITO.flatMap((fila, y) =>
    [...fila].map((v, x) => (
      <rect
        key={`${x}-${y}`}
        className="f-pixel"
        style={{ '--i': y }}
        x={18 + x * 4}
        y={6 + y * 4}
        width="3.5"
        height="3.5"
        opacity={0.1 + Number(v) / 10}
      />
    )),
  ),
}

// Ilustraciones de los proyectos.
export default function Figura({ id }) {
  return (
    <svg className="figura" viewBox="0 0 100 74" aria-hidden="true">
      {FIGURAS[id]}
    </svg>
  )
}
