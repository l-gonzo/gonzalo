// Crea la versión para teléfonos: copia reducida de public/frames y public/clips
// en public/ligera. Requiere FFmpeg.
//
//   npm run ligera
//
// Hay que repetirlo cada vez que cambien los frames o los movimientos.
import { spawn } from 'node:child_process'
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const ALTO = 900
const CALIDAD = 88
const DESTINO = 'public/ligera'

const reducir = (carpeta) =>
  new Promise((listo, fallo) => {
    const destino = `${DESTINO}/${carpeta}`
    mkdirSync(destino, { recursive: true })
    const ffmpeg = spawn('ffmpeg', [
      '-v', 'error', '-i', `public/${carpeta}/frame_%04d.webp`,
      '-vf', `scale=-2:${ALTO}:flags=lanczos`,
      '-c:v', 'libwebp', '-quality', String(CALIDAD),
      `${destino}/frame_%04d.webp`,
    ], { stdio: ['ignore', 'inherit', 'inherit'] })
    ffmpeg.on('error', () => fallo(new Error('No se pudo ejecutar ffmpeg. ¿Está instalado?')))
    ffmpeg.on('close', (codigo) => {
      const originales = readdirSync(`public/${carpeta}`).filter((f) => f.startsWith('frame_'))
      const total = readdirSync(destino).length
      if (codigo !== 0 || total !== originales.length) fallo(new Error(`${carpeta}: incompleta`))
      else listo()
    })
  })

rmSync(DESTINO, { recursive: true, force: true })
const carpetas = ['frames', ...readdirSync('public/clips').map((nombre) => `clips/${nombre}`)]
await Promise.all(carpetas.map(reducir))

const { ancho, alto } = JSON.parse(readFileSync('src/personaje/datos/frames.json', 'utf8'))
const medidas = { ancho: Math.round((ancho * ALTO) / alto), alto: ALTO }
writeFileSync('src/personaje/datos/ligera.json', JSON.stringify(medidas, null, 2) + '\n')
console.log(`${carpetas.length} carpetas de ${medidas.ancho}x${medidas.alto} en ${DESTINO}`)
