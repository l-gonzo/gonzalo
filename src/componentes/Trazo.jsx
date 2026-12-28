// El dibujo de Sobre mí: una sola línea separa dos clases de datos, recorre una red (el modelo) y
// termina siendo una ventana de código (el software).
const CLASE_A = [[28, 62], [52, 30], [84, 40], [40, 94], [118, 16]]
const CLASE_B = [[86, 116], [118, 92], [142, 66], [160, 112], [184, 60]]
const ENTRADA = [30, 75, 120]
const OCULTA = [18, 56, 94, 132]
const SALIDA_RED = [368, 75]
const retraso = (x) => ({ '--t': `${(0.35 + x / 330).toFixed(2)}s` }) // al paso de la línea

export default function Trazo() {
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
