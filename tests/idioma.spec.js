import { perfiles } from '../src/perfil/index.js'
import { SECCIONES, expect, ir, test } from './ayuda.js'

const listo = (page) => page.locator('.carga').waitFor({ state: 'detached' })

for (const locale of ['es-MX', 'fr-FR']) {
  test.describe(locale, () => {
    test.use({ locale })

    test('abre en inglés y recuerda el idioma elegido', async ({ page }) => {
      await page.goto('/')
      await listo(page)
      await expect(page.locator('html')).toHaveAttribute('lang', 'en')
      await page.locator('.idioma').click()
      await ir(page, 'contact')
      await page.reload()
      await listo(page)
      await expect(page.locator('html')).toHaveAttribute('lang', 'es')
      await expect(page).toHaveTitle('Gonzalo')
    })
  })
}

test('las secciones van en inglés en la URL', async ({ page }) => {
  await page.goto('/#about')
  const enlaces = await page.locator('.dock a').evaluateAll((a) => a.map((e) => e.hash.slice(1)))
  expect(enlaces).toEqual(SECCIONES)
})

test('los dos idiomas tienen los mismos textos', () => {
  const forma = (valor) => {
    if (typeof valor === 'function') return 'función'
    if (Array.isArray(valor)) return valor.map(forma)
    if (valor === null || typeof valor !== 'object') return typeof valor
    return Object.fromEntries(Object.entries(valor).map(([clave, v]) => [clave, forma(v)]))
  }
  expect(forma(perfiles.es)).toEqual(forma(perfiles.en))
})
