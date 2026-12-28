import iconos from './iconos.json'

// Logotipos de Simple Icons (CC0). Siempre van junto a un nombre, por eso se
// ocultan a los lectores de pantalla.
// Logotipos anchos o de trazo fino: se dibujan más grandes para que se distingan.
const GRANDES = ['mysql', 'microsoftsqlserver', 'dotnet', 'amazonaws']

export function Icono({ id }) {
  return (
    <svg
      className={GRANDES.includes(id) ? 'icono icono--grande' : 'icono'}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={iconos[id]} />
    </svg>
  )
}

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

export function Figura({ id }) {
  return (
    <svg className="figura" viewBox="0 0 100 74" aria-hidden="true">
      {FIGURAS[id]}
    </svg>
  )
}

// Sobre mí: una sola línea separa dos clases de datos, recorre una red (el modelo) y
// termina siendo una ventana de código (el software).
const CLASE_A = [[28, 62], [52, 30], [84, 40], [40, 94], [118, 16]]
const CLASE_B = [[86, 116], [118, 92], [142, 66], [160, 112], [184, 60]]
const ENTRADA = [30, 75, 120]
const OCULTA = [18, 56, 94, 132]
const SALIDA_RED = [368, 75]
const retraso = (x) => ({ '--t': `${(0.35 + x / 330).toFixed(2)}s` }) // al paso de la línea

export function Trazo() {
  return (
    <svg className="trazo" viewBox="0 0 600 150" aria-hidden="true">
      <g className="t-red">
        {OCULTA.flatMap((y) => [
          ...ENTRADA.map((e) => <path key={`e${e}${y}`} style={retraso(260)} d={`M232 ${e}L300 ${y}`} />),
          <path key={y} style={retraso(320)} d={`M300 ${y}L${SALIDA_RED}`} />,
        ])}
      </g>
      <path
        className="t-linea"
        pathLength="1"
        d="M8 138C50 132 62 74 98 74S150 20 180 24S206 75 232 75L300 56L368 75H420V30Q420 18 432 18H580Q592 18 592 30V120Q592 132 580 132H432Q420 132 420 120V75"
      />
      <path className="t-codigo" style={retraso(560)} d="M492 56l-20 19 20 19M520 56l20 19-20 19" />
      {CLASE_A.map(([x, y]) => <circle key={x} className="t-punto" style={retraso(x)} cx={x} cy={y} r="5.5" />)}
      {CLASE_B.map(([x, y]) => <circle key={x} className="t-punto t-punto--b" style={retraso(x)} cx={x} cy={y} r="5.5" />)}
      {[...ENTRADA.map((y) => [232, y]), ...OCULTA.map((y) => [300, y]), SALIDA_RED].map(([x, y]) => (
        <circle
          key={`${x}${y}`}
          className={y === 75 || y === 56 ? 't-punto t-punto--b' : 't-punto'}
          style={retraso(x)}
          cx={x}
          cy={y}
          r="8"
        />
      ))}
    </svg>
  )
}
