import { abrir, expect, test } from './ayuda.js'

test('Proyectos abre uno a la vez', async ({ page }) => {
  await abrir(page, 'projects')
  for (const i of [1, 2, 0]) {
    await page.locator('.proyectos button').nth(i).click()
    await expect(page.locator('.proyectos [data-abierto=true]')).toHaveCount(1)
    await expect(page.locator('.ficha').nth(i)).toBeVisible()
  }
})

test('Experiencia muestra los logros del puesto elegido', async ({ page }) => {
  await abrir(page, 'experience')
  const botones = page.locator('.linea button')
  for (let i = 0; i < (await botones.count()); i++) {
    await botones.nth(i).click()
    await expect(botones.nth(i)).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('.logros > [data-visible=true]')).toHaveCount(1)
  }
})

test('Habilidades marca las tecnologías de cada una', async ({ page }) => {
  await abrir(page, 'skills', 'es')
  const activas = page.locator('.mural [data-estado=activa]')
  await page.locator('.fila button').first().focus()
  await page.keyboard.press('Enter')
  await expect(activas.first()).toContainText('Machine learning')
  await page.keyboard.press('Enter')
  await expect(activas).toHaveCount(0)
  await page.locator('.mural-tecnologias li').first().hover()
  await expect(activas.first()).toBeVisible()
  await page.mouse.move(1420, 780)
  await expect(activas).toHaveCount(0)
})

test('los roles se turnan y la pausa los detiene', async ({ page }) => {
  await abrir(page)
  const rol = page.locator('.roles [data-estado=actual]')
  const primero = await rol.textContent()
  await expect(rol).not.toHaveText(primero, { timeout: 15_000 }) // empiezan después de escribirse
  await page.locator('.pausa').click()
  const detenido = await rol.textContent()
  await page.waitForTimeout(3200)
  await expect(rol).toHaveText(detenido)
})

test('no pide nada a otros sitios', async ({ page, baseURL }) => {
  const externas = []
  page.on('request', (r) => {
    if (!r.url().startsWith(baseURL) && !/^(data|blob):/.test(r.url())) externas.push(r.url())
  })
  await abrir(page)
  await page.waitForLoadState('networkidle')
  expect(externas).toEqual([])
})

test('los íconos de la pestaña y del teléfono existen', async ({ page, request }) => {
  await page.goto('/')
  const enlaces = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]')
  await expect(enlaces).toHaveCount(2)
  for (const enlace of await enlaces.evaluateAll((lista) => lista.map((e) => e.href))) {
    const respuesta = await request.get(enlace)
    expect(respuesta.headers()['content-type'], enlace).toMatch(/^image\//)
  }
})

test('la vista previa al compartir apunta a una imagen que existe', async ({ page, request }) => {
  await abrir(page)
  const imagen = await page.locator('meta[property="og:image"]').getAttribute('content')
  expect(imagen).toMatch(/^https:\/\/l-gonzo\.github\.io\//)
  const respuesta = await request.get(new URL(imagen).pathname)
  expect(respuesta.headers()['content-type']).toBe('image/jpeg')
})

test('el correo se copia sin aparecer nunca en la página ni en el código', async ({ page, request, context }) => {
  const direccion = /[\w.+-]+@[\w-]+\.[a-z]{2,}/i
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await abrir(page, 'contact', 'es')
  for (const url of await page.locator('script[src]').evaluateAll((lista) => lista.map((e) => e.src))) {
    expect((await (await request.get(url)).text()).match(direccion)).toBeNull()
  }
  const boton = page.locator('.contactos button')
  await page.setViewportSize({ width: 320, height: 640 })
  await boton.click()
  await expect(boton).toContainText('Dirección copiada')
  expect(await boton.evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(direccion)
  expect(await page.content()).not.toMatch(direccion)
  await expect(boton).toContainText('Escribir')
})

for (const fecha of ['2027-01-01', '2027-06-15', '2028-01-31']) {
  test(`la línea de Experiencia cabe el ${fecha}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 })
    await page.clock.setSystemTime(new Date(`${fecha}T12:00:00`))
    await abrir(page, 'experience')
    expect(await page.locator('.panel').evaluate((e) => e.scrollWidth - e.clientWidth)).toBe(0)
    for (const nombre of await page.locator('.linea strong').all()) {
      expect((await nombre.boundingBox()).x).toBeGreaterThanOrEqual(0)
    }
  })
}
