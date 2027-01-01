import { abrir, enSeccion, expect, ir, llegar, test } from './ayuda.js'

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
})

test('"atrás" no recorre las secciones por las que se pasó', async ({ page }) => {
  await abrir(page, 'home')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowDown')
  await enSeccion(page, 'experience')
  await page.locator('.dock a[href="#contact"]').click()
  await enSeccion(page, 'contact')
  await page.goBack()
  await enSeccion(page, 'experience')
})

test.describe('teléfono', () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true })

  test('deslizar, dock y cerrar la ventana', async ({ page }) => {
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
    await page.locator('.entrar').tap()
    await enSeccion(page, 'about')
    await llegar(page, 'laptop')
    const enlace = page.locator('.dock a[href="#skills"]')
    await enlace.tap()
    await enSeccion(page, 'skills')
    await page.locator('.cerrar').tap()
    await enSeccion(page, 'home')
  })
})

test.describe('teléfono, deslizar de lado', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test('cambia de sección solo en la laptop, salvo en diagonal o desde la orilla', async ({ page }) => {
    await abrir(page)
    const sesion = await page.context().newCDPSession(page)
    const deslizar = async ([x1, y1], [x2, y2]) => {
      const tocar = (type, punto) =>
        sesion.send('Input.dispatchTouchEvent', { type, touchPoints: punto ? [punto] : [] })
      await tocar('touchStart', { x: x1, y: y1 })
      for (let i = 1; i <= 6; i++)
        await tocar('touchMove', { x: x1 + ((x2 - x1) * i) / 6, y: y1 + ((y2 - y1) * i) / 6 })
      await tocar('touchEnd')
      await page.waitForTimeout(400)
    }
    await deslizar([300, 300], [120, 310])
    await expect(page).not.toHaveURL(/#about/) // en Inicio no entra
    await page.locator('.entrar').tap()
    await llegar(page, 'laptop')
    await deslizar([300, 400], [120, 390])
    await enSeccion(page, 'experience')
    await deslizar([300, 500], [180, 390])
    await enSeccion(page, 'experience')
    await deslizar([8, 400], [200, 400])
    await enSeccion(page, 'experience')
    await deslizar([120, 400], [300, 400])
    await enSeccion(page, 'about')
    await deslizar([120, 400], [300, 400]) // tampoco sale
    await enSeccion(page, 'about')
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
    await expect(page.locator('.panel--about')).toBeVisible({ timeout: 10_000 })
    await tocar('touchMove', 560)
    await tocar('touchEnd')
    await enSeccion(page, 'experience')
  })
})

for (const [nombre, viewport] of [
  ['computadora', { width: 1440, height: 810 }],
  ['teléfono', { width: 390, height: 844 }],
]) {
  test(`las secciones solo están en la laptop; en Inicio, el botón para entrar (${nombre})`, async ({ page }) => {
    await page.setViewportSize(viewport)
    const dock = '.dock'
    await abrir(page)
    await expect(page.locator(dock)).toBeHidden()
    await expect(page.locator('.marca')).toBeHidden()
    await expect(page.locator('.idioma')).toBeInViewport({ ratio: 1 })
    await page.locator('.entrar').click()
    await enSeccion(page, 'about')
    // Llega dentro de la pantalla de la laptop, con el contenido (se revisa en cada cuadro).
    await page.waitForFunction((de) => {
      const estilo = document.querySelector(de)?.style
      return estilo?.transform.startsWith('matrix3d') && Number(estilo.opacity) > 0
    }, dock)
    await llegar(page, 'laptop')
    expect(await page.locator(dock).evaluate((e) => getComputedStyle(e).transform)).toBe('none')
    await expect(page.locator(dock)).toBeVisible()
    await ir(page, 'home')
    await llegar(page, 'personaje')
    await expect(page.locator(dock)).toBeHidden()
  })
}

test('la ventana se arrastra, se agranda, se minimiza y se cierra', async ({ page }) => {
  await abrir(page, 'about')
  const ventana = page.locator('.ventana')
  await page.waitForTimeout(500)
  const inicio = await ventana.boundingBox()
  const arrastrar = async (dx, dy) => {
    const { x, y } = await page.locator('.titulo').boundingBox()
    await page.mouse.move(x + 300, y + 15)
    await page.mouse.down()
    await page.mouse.move(x + 300 + dx, y + 15 + dy, { steps: 4 })
    await page.mouse.up()
  }
  await arrastrar(120, 60)
  const movida = await ventana.boundingBox()
  expect(Math.round(movida.x - inicio.x)).toBe(120)
  expect(Math.round(movida.y - inicio.y)).toBe(60)
  await arrastrar(-200, -500)
  expect((await ventana.boundingBox()).y).toBeCloseTo(inicio.y, 0) // no tapa la barra
  await page.locator('.titulo').dblclick({ position: { x: 300, y: 15 } })
  await expect.poll(async () => (await ventana.boundingBox()).width).toBe(1440)
  await page.locator('.agrandar').click()
  await expect.poll(async () => Math.round((await ventana.boundingBox()).x)).toBe(Math.round(inicio.x))
  await page.locator('.minimizar').click()
  await expect(ventana).toBeHidden()
  await page.locator('.dock [aria-current]').click()
  await expect(ventana).toBeVisible()
  await page.locator('.minimizar').click()
  await page.keyboard.press('ArrowDown') // la siguiente se abre a la vista
  await enSeccion(page, 'experience')
  await expect(page.locator('.panel--experience')).toBeVisible()
  await page.locator('.cerrar').click()
  await enSeccion(page, 'home')
})

test('se entra al hacer clic en la laptop del personaje', async ({ page }) => {
  await abrir(page)
  await expect(page.locator('.nota')).toBeVisible()
  // La nota se quita en cuanto se abre, antes de que avance el video.
  await page.evaluate(() => {
    document.querySelector('.laptop').click()
    window.addEventListener('hashchange', () =>
      requestAnimationFrame(() => (window.__nota = document.querySelectorAll('.nota').length)),
    )
  })
  await enSeccion(page, 'about')
  await expect.poll(() => page.evaluate(() => window.__nota)).toBe(0)
  await llegar(page, 'laptop')
  await ir(page, 'home')
  await llegar(page, 'personaje')
  await expect(page.locator('.nota')).toBeVisible()
})

test('la tecla Enter abre el portafolio, salvo que haya un enlace enfocado', async ({ page }) => {
  await abrir(page)
  await page.locator('.acciones .enlace').focus()
  await page.keyboard.press('Enter')
  await enSeccion(page, 'contact')
  await ir(page, 'home')
  await llegar(page, 'personaje')
  await page.evaluate(() => document.activeElement.blur())
  await page.keyboard.press('Enter')
  await enSeccion(page, 'about')
})

test('en Inicio el cursor es propio y en la laptop, el normal', async ({ page }) => {
  await abrir(page)
  await expect(page.locator('.cursor')).toBeHidden()
  await page.mouse.move(500, 200)
  await expect(page.locator('.cursor')).toBeVisible()
  await page.locator('.entrar').hover()
  await expect(page.locator('.cursor')).toHaveAttribute('data-sobre', 'true')
  await ir(page, 'about')
  await llegar(page, 'laptop')
  await expect(page.locator('.cursor')).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.dataset.cursor)).toBeUndefined()
})

test('cada ventana recuerda si quedó agrandada', async ({ page }) => {
  await abrir(page, 'about')
  const grande = (valor) => expect(page.locator('.ventana')).toHaveAttribute('data-grande', valor)
  await page.locator('.agrandar').click()
  await grande('true')
  await ir(page, 'projects')
  await grande('false')
  await ir(page, 'about')
  await grande('true')
  await ir(page, 'home')
  await llegar(page, 'personaje')
  await ir(page, 'about')
  await grande('true')
  await page.locator('.agrandar').click()
  await ir(page, 'projects')
  await ir(page, 'about')
  await grande('false')
})
