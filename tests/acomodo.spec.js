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
  // Las esquinas de los controles no deben tapar el contenido.
  const controles = [...document.querySelectorAll('.pausa, .idioma, .dock')].map((c) =>
    c.getBoundingClientRect(),
  )
  const encima = (a, b) =>
    a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
  for (const e of panel.querySelectorAll('h1, p, .logros [data-visible=true] li, .anios span, .fila, a')) {
    const r = e.getBoundingClientRect()
    if (r.width > 1 && getComputedStyle(e).visibility !== 'hidden' && controles.some((c) => encima(r, c)))
      lista.push(`bajo los controles: ${e.textContent.slice(0, 30)}`)
  }
  const barra = document.querySelector('.sistema')
  if (barra) {
    // Su fondo sobresale a propósito; lo que contiene, no.
    const cajas = [...barra.children].map((e) => e.getBoundingClientRect())
    if (cajas.some((r, i) => r.right > window.innerWidth || (i && r.left < cajas[i - 1].right)))
      lista.push('barra de sistema encimada')
  }
  for (const e of panel.querySelectorAll('h1, h2, p, li, a, button, strong')) {
    const { visibility, position } = getComputedStyle(e)
    const r = e.getBoundingClientRect()
    if (visibility === 'hidden' || position === 'absolute' || r.width <= 1) continue
    if (r.left < caja.left - 1 || r.right > caja.right + 1 || r.bottom > caja.bottom + 1)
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
