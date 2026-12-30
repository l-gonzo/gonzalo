import { abrir, enSeccion, expect, ir, test } from './ayuda.js'

test('la rueda cambia una sección por gesto', async ({ page }) => {
  await abrir(page)
  await page.mouse.move(300, 300)
  await page.mouse.wheel(0, 100)
  await enSeccion(page, 'about')
  await page.waitForTimeout(600)
  await page.mouse.wheel(0, -100)
  await enSeccion(page, 'home')
})

test('la inercia del trackpad cuenta como un solo gesto', async ({ page }) => {
  await abrir(page)
  await page.evaluate(async () => {
    for (let deltaY = 120; deltaY > 1; deltaY *= 0.93) {
      window.dispatchEvent(new WheelEvent('wheel', { deltaY }))
      await new Promise((listo) => setTimeout(listo, 16))
    }
  })
  await page.waitForTimeout(400)
  await enSeccion(page, 'about')
})

test('teclado, zoom y tope al final', async ({ page }) => {
  await abrir(page, 'education')
  await page.keyboard.press('PageDown')
  await enSeccion(page, 'skills')
  await page.evaluate(() =>
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 300, ctrlKey: true })),
  )
  await page.waitForTimeout(250)
  await enSeccion(page, 'skills')
  await page.keyboard.press('ArrowDown')
  await enSeccion(page, 'contact')
  await page.keyboard.press('ArrowDown')
  await enSeccion(page, 'contact')
  await expect(page.locator('.siguiente')).toHaveCount(0)
})

test('"atrás" no recorre las secciones por las que se pasó', async ({ page }) => {
  await abrir(page, 'home')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await enSeccion(page, 'experience')
  await page.locator('.menu a[href="#contact"]').click()
  await enSeccion(page, 'contact')
  await page.goBack()
  await enSeccion(page, 'experience')
})

test.describe('teléfono', () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true })

  test('deslizar, botón siguiente y menú', async ({ page }) => {
    await abrir(page)
    const sesion = await page.context().newCDPSession(page)
    const deslizar = async (desde, hasta) => {
      const tocar = (type, y) =>
        sesion.send('Input.dispatchTouchEvent', {
          type,
          touchPoints: type === 'touchEnd' ? [] : [{ x: 180, y }],
        })
      await tocar('touchStart', desde)
      for (let i = 1; i <= 6; i++) await tocar('touchMove', desde + ((hasta - desde) * i) / 6)
      await tocar('touchEnd')
      await page.waitForTimeout(500)
    }
    await deslizar(450, 200)
    await enSeccion(page, 'about')
    await deslizar(200, 450)
    await enSeccion(page, 'home')
    await deslizar(330, 320) // un roce no cambia
    await enSeccion(page, 'home')
    await page.locator('.siguiente').tap()
    await enSeccion(page, 'about')

    await page.locator('.abrir').tap()
    const enlace = page.locator('.menu a[href="#skills"]')
    await expect(enlace).toBeVisible()
    await deslizar(450, 200) // con el menú abierto no cambia
    await enSeccion(page, 'about')
    await enlace.tap()
    await enSeccion(page, 'skills')
    await expect(enlace).toBeHidden()
  })
})

test.describe('teléfono, deslizar rápido', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('cuenta el segundo gesto aunque la sección se reemplace a la mitad', async ({ page }) => {
    await abrir(page)
    const sesion = await page.context().newCDPSession(page)
    const tocar = (type, y) =>
      sesion.send('Input.dispatchTouchEvent', { type, touchPoints: y ? [{ x: 180, y }] : [] })
    await tocar('touchStart', 700)
    await tocar('touchMove', 560)
    await tocar('touchEnd')
    await tocar('touchStart', 700) // sobre la sección que se está yendo
    await expect(page.locator('.panel--about')).toBeVisible()
    await tocar('touchMove', 560)
    await tocar('touchEnd')
    await enSeccion(page, 'experience')
  })
})

test('el indicador del menú queda sobre la sección activa', async ({ page }) => {
  await abrir(page)
  await ir(page, 'skills')
  await expect
    .poll(() =>
      page.evaluate(() => {
        const marca = document.querySelector('.marcador').getBoundingClientRect()
        const activo = document.querySelector('.menu [aria-current]').getBoundingClientRect()
        return Math.abs(marca.left - activo.left) + Math.abs(marca.width - activo.width)
      }),
    )
    .toBeLessThan(2)
})
