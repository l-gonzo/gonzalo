// Fechas como años con decimales: '2025-07' → 2025.5. El fin incluye su mes.
const enAnios = (fecha, mesesExtra = 0) => {
  const [anio, mes] = fecha.split('-').map(Number)
  return anio + (mes - 1 + mesesExtra) / 12
}

const hoy = () => {
  const fecha = new Date()
  return fecha.getFullYear() + (fecha.getMonth() + 1) / 12
}

// Escala común de una lista de periodos: posición de cada barra y de cada año, en %.
export const escalaDe = (lista) => {
  const ahora = hoy()
  const tramos = lista.map(({ periodo: [desde, hasta] }) => [
    enAnios(desde),
    hasta ? enAnios(hasta, 1) : ahora,
  ])
  const inicio = Math.floor(Math.min(...tramos.map(([desde]) => desde)))
  const fin = Math.max(...tramos.map(([, hasta]) => hasta))
  const pos = (valor) => ((valor - inicio) / (fin - inicio)) * 100
  const anios = Array.from({ length: Math.ceil(fin - inicio) }, (_, i) => inicio + i)
  return {
    anios: anios.map((anio) => ({ anio, x: pos(anio) })),
    barras: tramos.map(([desde, hasta]) => ({
      x: pos(desde),
      ancho: pos(hasta) - pos(desde),
      avance: Math.min(1, Math.max(0, (ahora - desde) / (hasta - desde))) * 100,
    })),
  }
}
