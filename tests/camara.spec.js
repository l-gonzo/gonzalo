import transicion from '../src/personaje/datos/transicion.json' with { type: 'json' }
import { abrir, enSeccion, espiarFrames, expect, ir, llegar, test } from './ayuda.js'

const recorrido = (page) =>
  page.evaluate(() =>
    window.__vistos.filter((v) => v.startsWith('transicion/')).map((v) => Number(v.split('/')[1])),
  )
const transformado = (page) =>
  page.locator('.monitor').evaluate((e) => getComputedStyle(e).transform !== 'none')

for (const [nombre, viewport] of [
  ['computadora', { width: 1440, height: 810 }],
  ['teléfono', { width: 390, height: 844 }],
]) {
  test.describe(nombre, () => {
    test.use({ viewport })

    test('entra a la laptop y regresa por el mismo camino', async ({ page }) => {
      await espiarFrames(page)
      await abrir(page)
      await ir(page, 'about')
      expect(await transformado(page)).toBe(true) // se ve dentro de la laptop
      await llegar(page, 'laptop')
      expect(await transformado(page)).toBe(false)
      await expect(page.locator('.escenario')).toBeHidden()
      const ida = await recorrido(page)
      expect(ida[0]).toBe(1)
      expect(ida.at(-1)).toBe(transicion.total)
      expect(ida).toEqual([...ida].sort((a, b) => a - b))

      await ir(page, 'home')
      await llegar(page, 'personaje')
      await expect(page.locator('.escenario')).toBeVisible()
      await expect(page.locator('.panel--home h1')).toBeVisible()
      const vuelta = (await recorrido(page)).slice(ida.length)
      expect(vuelta.at(-1)).toBe(1)
      expect(vuelta).toEqual([...vuelta].sort((a, b) => b - a))
    })
  })
}

test('entre secciones de la laptop no hay viaje', async ({ page }) => {
  await espiarFrames(page)
  await abrir(page, 'about')
  await ir(page, 'skills')
  await page.waitForTimeout(500)
  expect(await recorrido(page)).toEqual([])
  await expect(page.locator('.escenario')).toBeHidden()
})

test('si se cambia de idea a medio camino, regresa desde ahí', async ({ page }) => {
  await espiarFrames(page)
  await abrir(page)
  await page.evaluate(() => (window.location.hash = 'projects'))
  await expect.poll(async () => (await recorrido(page)).at(-1) ?? 0).toBeGreaterThan(25)
  await page.evaluate(() => (window.location.hash = 'home'))
  await llegar(page, 'personaje')
  await enSeccion(page, 'home')
  await expect(page.locator('.panel--home h1')).toBeVisible()
  const pasos = await recorrido(page)
  expect(Math.max(...pasos)).toBeLessThan(transicion.total)
  for (let i = 1; i < pasos.length; i++) expect(Math.abs(pasos[i] - pasos[i - 1])).toBeLessThan(8)
})

test('en pausa cambia sin viaje', async ({ page }) => {
  await espiarFrames(page)
  await abrir(page)
  await page.locator('.pausa').click()
  await ir(page, 'contact')
  await llegar(page, 'laptop')
  await ir(page, 'home')
  await llegar(page, 'personaje')
  expect(await recorrido(page)).toEqual([])
})

test('si la transición no carga, el contenido se ve igual', async ({ page }) => {
  await page.route('**/clips/transicion/**', (ruta) => ruta.abort())
  await abrir(page)
  await ir(page, 'about')
  await llegar(page, 'laptop')
  await expect(page.locator('.panel--about .entrada')).toBeVisible()
  expect(await transformado(page)).toBe(false)
})

test('si se cambia de idea justo al llegar a la laptop, Inicio no queda oculto', async ({ page }) => {
  await abrir(page)
  // Regresa en el mismo cuadro en que la cámara da el paso, antes de montar la sección.
  await page.evaluate(() => {
    const pantalla = document.querySelector('.pantalla')
    new MutationObserver((_, observador) => {
      if (pantalla.dataset.vista !== 'laptop') return
      observador.disconnect()
      window.location.hash = 'home'
    }).observe(pantalla, { attributes: true })
    window.location.hash = 'projects'
  })
  await page.waitForTimeout(1500)
  await llegar(page, 'personaje')
  await expect(page.locator('.panel--home h1')).toBeVisible()
  await expect(page.locator('.dock')).toHaveCount(0)
})
