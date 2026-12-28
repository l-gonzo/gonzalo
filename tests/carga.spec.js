import { expect, test } from './ayuda.js'

test('el avance crece y la pantalla de carga se quita', async ({ page }) => {
  await page.goto('/', { waitUntil: 'commit' })
  await page.locator('.carga').waitFor()
  const avances = await page.evaluate(async () => {
    const lista = []
    for (let e; (e = document.querySelector('.carga')); ) {
      lista.push(Number(e.getAttribute('aria-valuenow')))
      await new Promise((listo) => setTimeout(listo, 50))
    }
    return lista
  })
  expect(avances).toEqual([...avances].sort((a, b) => a - b))
  expect(avances.at(-1)).toBe(100)
  expect(await page.evaluate(() => 'cargando' in document.documentElement.dataset)).toBe(false)
})

test('con internet lento se entra a los 6 segundos', async ({ page }) => {
  await page.route('**/frames/frame_*', async (ruta) => {
    if (!ruta.request().url().includes('0001')) await new Promise((listo) => setTimeout(listo, 20_000))
    await ruta.continue().catch(() => {})
  })
  const inicio = Date.now()
  await page.goto('/', { waitUntil: 'commit' })
  await page.locator('.carga').waitFor()
  await page.locator('.carga').waitFor({ state: 'detached' })
  expect(Date.now() - inicio).toBeLessThan(10_000)
})
