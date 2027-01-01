import { test as base, expect } from '@playwright/test'

export const SECCIONES = ['home', 'about', 'experience', 'projects', 'education', 'skills', 'contact']

// Cualquier error de la página hace fallar la prueba.
export const test = base.extend({
  page: async ({ page }, usar) => {
    const errores = []
    page.on('pageerror', (error) => errores.push(error.message))
    await usar(page)
    expect(errores).toEqual([])
  },
})

export async function abrir(page, seccion = '', idioma = 'en') {
  await page.addInitScript((valor) => {
    if (!localStorage.getItem('idioma')) localStorage.setItem('idioma', valor)
  }, idioma)
  await page.goto(`/${seccion && `#${seccion}`}`)
  await page.locator('.carga').waitFor({ state: 'detached' })
}

/** Espera a que la cámara termine de ir a la laptop o de regresar al personaje. */
export const llegar = async (page, vista) => {
  await expect(page.locator(`.pantalla[data-vista=${vista}]`)).toBeVisible({ timeout: 10_000 })
  await expect(page.locator('.camara')).toBeHidden({ timeout: 10_000 })
}

export const ir = async (page, seccion) => {
  await page.evaluate((id) => (window.location.hash = id), seccion)
  await expect(page.locator(`.panel--${seccion}:not([data-sale=true])`)).toBeVisible({ timeout: 10_000 })
}

export const enSeccion = (page, seccion) => expect(page).toHaveURL(new RegExp(`#${seccion}$`))

/** Anota en window.__vistos cada frame que se dibuja, como "mirada/12". */
export const espiarFrames = (page, { fallaDecodificar } = {}) =>
  page.addInitScript((falla) => {
    const rutas = new WeakMap()
    const nombres = new WeakMap()
    let fallas = 0
    window.__vistos = []
    const { fetch, createImageBitmap } = window
    window.fetch = async (...args) => {
      const respuesta = await fetch(...args)
      if (!String(args[0]).includes('/frame_')) return respuesta
      const blob = await respuesta.blob()
      const [carpeta, archivo] = String(args[0]).split('/').slice(-2)
      rutas.set(blob, `${carpeta}/${Number(archivo.match(/\d+/)[0])}`)
      return { ok: respuesta.ok, blob: async () => blob }
    }
    window.createImageBitmap = async (blob) => {
      const nombre = rutas.get(blob)
      if (nombre === falla && fallas++ === 0) throw new Error('falla simulada')
      const bitmap = await createImageBitmap(blob)
      nombres.set(bitmap, nombre)
      return bitmap
    }
    const dibujar = CanvasRenderingContext2D.prototype.drawImage
    CanvasRenderingContext2D.prototype.drawImage = function (imagen, ...args) {
      if (nombres.has(imagen)) window.__vistos.push(nombres.get(imagen))
      return dibujar.call(this, imagen, ...args)
    }
  }, fallaDecodificar)

export { expect }
