import { SECCIONES, abrir, expect, ir, test } from './ayuda.js'

const PANTALLAS = [
  [1440, 810], [1280, 640], [1180, 820], [820, 1180], [768, 1024],
  [390, 844], [390, 664], [360, 640], [844, 390], [667, 375],
]

test.use({ contextOptions: { reducedMotion: 'reduce' } })

// Lo que se sale del panel, se encima con los controles o necesita scroll.
const problemas = () => {
  const panel = document.querySelector('.panel')
  const caja = panel.getBoundingClientRect()
  const lista = []
  if (panel.scrollHeight > panel.clientHeight + 1) lista.push('scroll vertical')
  if (panel.scrollWidth > panel.clientWidth + 1) lista.push('scroll horizontal')
  if (document.documentElement.scrollWidth > window.innerWidth) lista.push('página ancha')
  for (const e of panel.querySelectorAll('h1, h2, p, li, a, button, strong')) {
    const { visibility, position } = getComputedStyle(e)
    const r = e.getBoundingClientRect()
    if (visibility === 'hidden' || position === 'absolute' || r.width <= 1) continue
    if (r.left < caja.left - 1 || r.right > window.innerWidth + 1 || r.bottom > window.innerHeight)
      lista.push(`se sale: ${e.textContent.slice(0, 30)}`)
  }
  return lista
}

for (const [width, height] of PANTALLAS) {
  for (const idioma of ['en', 'es']) {
    test(`todo cabe en ${width}x${height} (${idioma})`, async ({ page }) => {
      await page.setViewportSize({ width, height })
      await abrir(page, '', idioma)
      for (const seccion of SECCIONES) {
        await ir(page, seccion)
        await page.waitForTimeout(100)
        expect.soft(await page.evaluate(problemas), seccion).toEqual([])
        if (seccion === 'projects') {
          for (const boton of await page.locator('.proyectos button').all()) {
            await boton.click()
            expect.soft(await page.evaluate(problemas), await boton.textContent()).toEqual([])
          }
        }
        if (seccion === 'skills') {
          const llenas = await page.locator('.fila').evaluateAll((filas) =>
            filas.map((fila) => {
              const rango = document.createRange()
              rango.selectNodeContents([...fila.querySelectorAll('button')].at(-1).firstChild)
              const ancho = rango.getBoundingClientRect().right - fila.getBoundingClientRect().left
              return ancho / fila.clientWidth
            }),
          )
          for (const parte of llenas) expect.soft(Math.abs(1 - parte)).toBeLessThan(0.016)
        }
      }
    })
  }
}
