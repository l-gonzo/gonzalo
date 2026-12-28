import { readdirSync } from 'node:fs'
import clips from '../src/personaje/datos/clips.json' with { type: 'json' }
import frames from '../src/personaje/datos/frames.json' with { type: 'json' }
import mirada from '../src/personaje/datos/mirada.json' with { type: 'json' }
import { abrir, espiarFrames, expect, ir, test } from './ayuda.js'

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
    for (const [nombre, { total }] of Object.entries({ ...clips, mirada })) {
      expect(contar(`${base}clips/${nombre}`), base + nombre).toBe(total)
    }
  }
})

test('descarga solo lo de la sección actual y la siguiente', async ({ page }) => {
  const pedidos = anotarDescargas(page)
  await abrir(page)
  await expect.poll(() => [...pedidos].sort()).toEqual([
    'clips/asentir', 'clips/mirada', 'clips/saludo', 'frames',
  ])
  await page.waitForTimeout(2000)
  expect(pedidos.size).toBe(4)
  await ir(page, 'education')
  await expect.poll(() => pedidos.has('clips/lentes') && pedidos.has('clips/senalar')).toBe(true)
  expect(pedidos.has('clips/teclear')).toBe(false)
})

test.describe('teléfono', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('usa la versión ligera, sin el giro del cursor', async ({ page }) => {
    const pedidos = anotarDescargas(page)
    await espiarFrames(page)
    await abrir(page)
    await vio(page, 'saludo')
    await page.waitForTimeout(1500)
    expect([...pedidos].sort()).toEqual([
      'ligera/clips/asentir', 'ligera/clips/saludo', 'ligera/frames',
    ])
    await page.locator('.tocar').tap()
    await vio(page, 'pulgar')
  })
})

for (const [acomodo, width, height, gesto, otro] of [
  ['al lado en computadora', 1440, 810, 'senalar', 'senalarAbajo'],
  ['abajo en tableta vertical', 820, 1180, 'senalarAbajo', 'senalar'],
  ['abajo en teléfono', 390, 844, 'senalarAbajo', 'senalar'],
]) {
  test(`en habilidades señala el texto: ${acomodo}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const pedidos = anotarDescargas(page)
    await espiarFrames(page)
    await abrir(page, 'skills')
    await vio(page, gesto)
    expect([...pedidos].some((carpeta) => carpeta.endsWith(`/${otro}`))).toBe(false)
  })
}

test('hace el movimiento de cada sección sin interrumpirlo', async ({ page }) => {
  await espiarFrames(page)
  await abrir(page, 'about')
  await vio(page, 'asentir')
  await ir(page, 'experience')
  await vio(page, 'teclear')
  const vistos = await page.evaluate(() => window.__vistos)
  const asentir = vistos.filter((v) => v.startsWith('asentir/')).map((v) => Number(v.split('/')[1]))
  expect(Math.max(...asentir)).toBeGreaterThan(clips.asentir.total - 3)
})

test('sigue el cursor aunque se haya quedado quieto durante un gesto', async ({ page }) => {
  await espiarFrames(page)
  await abrir(page)
  await vio(page, 'saludo')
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
  await ir(page, 'contact')
  await page.waitForTimeout(800)
  expect(await page.evaluate(() => window.__vistos.length)).toBe(antes)
  await page.locator('.pausa').click()
  await page.waitForTimeout(1500)
  const vistos = await page.evaluate(() => window.__vistos)
  expect(vistos.length).toBeGreaterThan(antes)
  expect(vistos.some((v) => v.startsWith('pulgar/'))).toBe(false)
})
