// Extrae los frames de un video a public/frames y actualiza src/personaje/datos/frames.json.
// Requiere FFmpeg instalado.
//
//   npm run frames -- video.mp4
//   npm run frames -- video.mp4 960:720:148:0     (recorte ancho:alto:x:y)
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'

const FPS = 24
const CALIDAD = 92
const DESTINO = 'public/frames'

const [video, recorte] = process.argv.slice(2)
if (!video || !existsSync(video)) {
  console.error('Uso: npm run frames -- video.mp4 [ancho:alto:x:y]')
  process.exit(1)
}

function ejecutar(programa, args) {
  const r = spawnSync(programa, args, { encoding: 'utf8' })
  if (r.error || r.status !== 0) {
    console.error(r.error ? `No se pudo ejecutar ${programa}. ¿Está instalado?` : r.stderr)
    process.exit(1)
  }
  return r.stdout
}

rmSync(DESTINO, { recursive: true, force: true })
mkdirSync(DESTINO, { recursive: true })

const filtros = [`fps=${FPS}`, recorte && `crop=${recorte}`].filter(Boolean).join(',')
ejecutar('ffmpeg', [
  '-v', 'error', '-i', video, '-vf', filtros,
  '-c:v', 'libwebp', '-quality', String(CALIDAD),
  `${DESTINO}/frame_%04d.webp`,
])

const total = readdirSync(DESTINO).length
const [ancho, alto] = ejecutar('ffprobe', [
  '-v', 'error', '-select_streams', 'v:0',
  '-show_entries', 'stream=width,height', '-of', 'csv=p=0',
  `${DESTINO}/frame_0001.webp`,
]).trim().split(',').map(Number)

writeFileSync('src/personaje/datos/frames.json', JSON.stringify({ total, fps: FPS, ancho, alto }, null, 2) + '\n')
console.log(`${total} frames de ${ancho}x${alto} en ${DESTINO}`)
