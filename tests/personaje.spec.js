import { readdirSync } from 'node:fs'
import clips from '../src/personaje/datos/clips.json' with { type: 'json' }
import frames from '../src/personaje/datos/frames.json' with { type: 'json' }
import transicion from '../src/personaje/datos/transicion.json' with { type: 'json' }
import mirada from '../src/personaje/datos/mirada.json' with { type: 'json' }
import { abrir, espiarFrames, expect, ir, llegar, test } from './ayuda.js'

const ultimo = (page) => page.evaluate(() => window.__vistos.at(-1) ?? '')
const vio = (page, nombre) =>
  expect
    .poll(() => page.evaluate((n) => window.__vistos.some((v) => v.startsWith(`${n}/`)), nombre), {
      timeout: 15_000,
    })
    .toBe(true)

// Mueve el cursor a la izquierda hasta que el personaje voltea del todo.
const sigueElCursor = (page, { mover = true } = {}) =>
  expect
    .poll(
      async () => {
        if (mover) await page.mouse.move(40, 400 + Math.random() * 50)
        const [nombre, frame] = (await ultimo(page)).split('/')
        return nombre === 'mirada' && Number(frame) < 25
      },
      { timeout: 20_000 },
    )
    .toBe(true)

/** Carpetas de clips pedidas al servidor. */
const anotarDescargas = (page) => {
  const pedidos = new Set()
  page.on('request', (r) => {
    const carpeta = new URL(r.url()).pathname.match(/^\/(.*)\/frame_/)?.[1]
    if (carpeta) pedidos.add(carpeta)
  })
  return pedidos
}

test('los archivos coinciden con los totales anotados', () => {
  const contar = (carpeta) =>
    readdirSync(`public/${carpeta}`).filter((f) => f.startsWith('frame_')).length
  for (const base of ['', 'ligera/']) {
    expect(contar(`${base}frames`)).toBe(frames.total)
    for (const [nombre, { total }] of Object.entries({ ...clips, mirada, transicion })) {
      expect(contar(`${base}clips/${nombre}`), base + nombre).toBe(total)
    }
  }
})

test('descarga solo lo que se va a ver', async ({ page }) => {
  const pedidos = anotarDescargas(page)
  await abrir(page)
  await expect.poll(() => [...pedidos].sort()).toEqual([
    'clips/mirada', 'clips/saludo', 'clips/teclear', 'clips/transicion', 'frames',
  ])
  await page.waitForTimeout(2000)
  expect(pedidos.size).toBe(5)
})

test.describe('teléfono', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('usa la versión ligera, sin el giro del cursor', async ({ page }) => {
    const pedidos = anotarDescargas(page)
    await espiarFrames(page)
    await abrir(page)
    await vio(page, 'teclear')
    await page.waitForTimeout(1500)
    expect([...pedidos].sort()).toEqual([
      'ligera/clips/saludo', 'ligera/clips/teclear', 'ligera/clips/transicion', 'ligera/frames',
    ])
    await page.locator('.tocar').tap()
    await vio(page, 'pulgar')
  })
})

test('sigue el cursor aunque se haya quedado quieto durante un gesto', async ({ page }) => {
  await espiarFrames(page)
  await abrir(page)
  await vio(page, 'teclear')
  await page.mouse.move(300, 400)
  await page.mouse.move(40, 400)
  await sigueElCursor(page, { mover: false })
})

test('sigue el cursor aunque falle la red en un frame', async ({ page }) => {
  let fallas = 0
  await page.route('**/clips/mirada/frame_0040.webp', (ruta) =>
    fallas++ < 1 ? ruta.abort() : ruta.continue(),
  )
  await espiarFrames(page)
  await abrir(page)
  await sigueElCursor(page)
})

test('sigue el cursor aunque falle al decodificar un frame', async ({ page }) => {
  await espiarFrames(page, { fallaDecodificar: `mirada/${mirada.centro + 1}` })
  await abrir(page)
  await sigueElCursor(page)
})

test('la pausa congela al personaje y no repite el gesto al reanudar', async ({ page }) => {
  await espiarFrames(page)
  await abrir(page)
  await page.locator('.pausa').click()
  await expect(page.locator('.tocar')).toBeDisabled()
  await page.waitForTimeout(300)
  const antes = await page.evaluate(() => window.__vistos.length)
  await page.waitForTimeout(800)
  expect(await page.evaluate(() => window.__vistos.length)).toBe(antes)
  await page.locator('.pausa').click()
  await page.waitForTimeout(1500)
  const nuevos = await page.evaluate((n) => window.__vistos.slice(n), antes)
  expect(nuevos.length).toBeGreaterThan(0)
  expect(nuevos.some((v) => v === 'teclear/1')).toBe(false)
})

const recortados = (page) =>
  page.locator('.panel--home').evaluate((e) => e.querySelectorAll('[style*="clip-path"]').length)

test('al llegar a Inicio teclea, con sonido, y las letras se escriben', async ({ page }) => {
  await page.addInitScript(() => {
    window.__sonidos = []
    const { start } = AudioBufferSourceNode.prototype
    AudioBufferSourceNode.prototype.start = function (cuando, desde) {
      window.__sonidos.push(desde)
      return start.call(this, cuando, desde)
    }
  })
  await espiarFrames(page)
  await abrir(page)
  expect(await recortados(page)).toBeGreaterThan(5)
  await vio(page, 'teclear')
  const alTerminar = await page.waitForFunction(
    () => !document.querySelector('.cursor-texto') && window.__vistos.at(-1),
  )
  expect(await alTerminar.jsonValue()).toMatch(/^teclear/) // terminan antes que él
  expect(await recortados(page)).toBe(0)
  expect(await page.evaluate(() => window.__sonidos.length)).toBe(1)
  await vio(page, 'saludo') // y al terminar, saluda una vez
  await expect.poll(() => ultimo(page), { timeout: 15_000 }).toMatch(/^frames/)
  const gestos = await page.evaluate(() =>
    window.__vistos.map((v) => v.split('/')[0]).filter((v, i, todos) => v !== 'frames' && v !== todos[i - 1]),
  )
  expect(gestos).toEqual(['teclear', 'saludo'])
})

test('al volver a Inicio las letras ya están y solo saluda', async ({ page }) => {
  await espiarFrames(page)
  await abrir(page)
  await vio(page, 'teclear') // se va a medio escribir
  await ir(page, 'about')
  await llegar(page, 'laptop')
  const antes = await page.evaluate(() => window.__vistos.length)
  await ir(page, 'home')
  expect(await recortados(page)).toBe(0)
  await expect(page.locator('.cursor-texto')).toHaveCount(0)
  await llegar(page, 'personaje')
  await expect
    .poll(() => page.evaluate((n) => window.__vistos.slice(n).some((v) => v.startsWith('saludo')), antes), { timeout: 10_000 })
    .toBe(true)
  expect(await page.evaluate((n) => window.__vistos.slice(n).some((v) => v.startsWith('teclear')), antes)).toBe(false)
})

test('si se entra por otra sección, se escriben al llegar a Inicio', async ({ page }) => {
  await espiarFrames(page)
  await abrir(page, 'about')
  await ir(page, 'home')
  expect(await recortados(page)).toBeGreaterThan(5)
  await expect.poll(() => recortados(page), { timeout: 15_000 }).toBe(0)
})

test('en pausa las letras se ven completas', async ({ page }) => {
  await abrir(page)
  await page.locator('.pausa').click()
  expect(await recortados(page)).toBe(0)
  await page.locator('.pausa').click()
  expect(await recortados(page)).toBe(0)
})

test('las letras se escriben aunque el movimiento no llegue', async ({ page }) => {
  await page.route('**/clips/teclear/**', () => {}) // nunca responde
  await espiarFrames(page)
  await abrir(page)
  await expect.poll(() => recortados(page), { timeout: 10_000 }).toBe(0)
  await vio(page, 'saludo') // ya no teclea: sería a destiempo
})

for (const trabado of [false, true]) {
  test(`el sonido y el tecleo van juntos${trabado ? ' aunque el equipo vaya lento' : ''}`, async ({ page }) => {
    await page.addInitScript(() => {
      window.__diferencias = []
      const { start } = AudioBufferSourceNode.prototype
      AudioBufferSourceNode.prototype.start = function (cuando, desde) {
        const { context } = this
        const origen = context.currentTime - desde
        window.__oido = () => context.currentTime - origen - (context.outputLatency || context.baseLatency)
        return start.call(this, cuando, desde)
      }
    })
    await espiarFrames(page)
    await page.addInitScript(() => {
      const vistos = window.__vistos
      vistos.push = (nombre) => {
        const [clip, frame] = nombre.split('/')
        if (clip === 'teclear' && window.__oido) {
          window.__diferencias.push(window.__oido() - (frame - 1) / 24)
        }
        return Array.prototype.push.call(vistos, nombre)
      }
    })
    await abrir(page)
    if (trabado) {
      await page.evaluate(() => {
        setInterval(() => {
          const fin = performance.now() + 70
          while (performance.now() < fin);
        }, 110)
      })
    }
    await vio(page, 'teclear')
    await page.locator('.tocar').click() // pedir otro movimiento no lo adelanta al sonido
    await vio(page, 'pulgar')
    const diferencias = await page.evaluate(() => window.__diferencias)
    expect(diferencias.length).toBeGreaterThan(20)
    // La de en medio: un cuadro suelto puede atrasarse si el equipo se congela.
    const orden = diferencias.map(Math.abs).sort((x, y) => x - y)
    expect(orden[Math.floor(orden.length / 2)]).toBeLessThan(trabado ? 0.2 : 0.1)
  })
}
