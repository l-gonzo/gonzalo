import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import { fps } from '../personaje/datos/frames.json'
import { escucharTecleo } from '../personaje/tecleo.js'
import { telon } from '../telon.js'

// Frames del movimiento en los que se oyen las teclas: ahí aparecen las letras.
const DESDE = 23
const HASTA = 73
const ESPERA = 3000 // ms: si el personaje no empieza (internet lento), se escriben solas

// Lo que se escribe, en orden.
const RENGLONES = '.saludo, h1, .roles [data-estado=actual], .entrar, .enlace, .tecnologias li'

/** Dónde termina cada letra de un renglón, en fracción de su ancho. La tecla cuenta como una. */
function medir(renglon) {
  const { left, width } = renglon.getBoundingClientRect()
  const orillas = []
  const anotar = ({ right }) => orillas.push((right - left) / width)
  const tecla = renglon.querySelector('kbd')
  if (tecla) anotar(tecla.getBoundingClientRect())
  const textos = document.createTreeWalker(renglon, NodeFilter.SHOW_TEXT)
  const rango = document.createRange()
  while (textos.nextNode()) {
    const nodo = textos.currentNode
    if (tecla?.contains(nodo)) continue
    for (let i = 1; i <= nodo.length; i++) {
      rango.setStart(nodo, i - 1)
      rango.setEnd(nodo, i)
      anotar(rango.getBoundingClientRect())
    }
  }
  return orillas
}

/**
 * Las letras de Inicio se escriben mientras el personaje teclea. Las letras ya están en la
 * página, recortadas: nada cambia de lugar y los lectores de pantalla las leen completas.
 * Si se escriben solas avisa con `alEscribirSolas`, para que él ya no teclee a destiempo.
 * Devuelve la referencia del cursor de texto y si ya terminó.
 */
export default function useEscritura(animado, alEscribirSolas) {
  const cursorRef = useRef(null)
  const [escrito, setEscrito] = useState(!animado)
  if (!animado && !escrito) setEscrito(true) // en pausa, o si ya se escribió, se ve todo

  const avisar = useEffectEvent(() => alEscribirSolas())

  useLayoutEffect(() => {
    if (escrito) return undefined
    const cursor = cursorRef.current
    const panel = cursor.parentElement
    const renglones = [...panel.querySelectorAll(RENGLONES)]
    const recortar = (renglon, hasta) => {
      renglon.style.clipPath = `inset(-1em ${(1 - hasta) * 100}% -1em -1.5em)`
    }
    for (const renglon of renglones) recortar(renglon, -1)

    let letras = null // [renglón, orilla] de cada una
    let puestas = 0
    let empezo = false
    let solas = false
    let reloj = 0

    const ponerCursor = (renglon, hasta) => {
      const lugar = renglon.getBoundingClientRect()
      const base = panel.getBoundingClientRect()
      const alto = Math.min(lugar.height, parseFloat(getComputedStyle(renglon).fontSize) * 1.1)
      const x = lugar.left - base.left + lugar.width * hasta + 3
      const y = lugar.top - base.top + panel.scrollTop + (lugar.height - alto) / 2
      cursor.style.height = `${alto}px`
      cursor.style.transform = `translate(${x}px, ${y}px)`
    }

    const escribir = (paso) => {
      letras ??= renglones.flatMap((renglon) => medir(renglon).map((orilla) => [renglon, orilla]))
      const avance = Math.min(1, (paso - DESDE) / (HASTA - DESDE))
      const cuantas = Math.floor(avance * letras.length)
      if (cuantas <= puestas) return
      for (; puestas < cuantas; puestas++) {
        const [renglon, orilla] = letras[puestas]
        if (letras[puestas + 1]?.[0] === renglon) recortar(renglon, orilla)
        else renglon.style.clipPath = ''
      }
      ponerCursor(...letras[puestas - 1])
      if (avance === 1) setEscrito(true)
    }

    const dejar = escucharTecleo((paso) => {
      if (solas) return
      if (paso !== null) {
        empezo = true
        escribir(paso)
      } else if (empezo) escribir(HASTA)
    })

    // Sin el personaje, al mismo ritmo.
    let vigente = true
    telon.then(() => {
      if (!vigente) return
      ponerCursor(renglones[0], 0)
      reloj = setTimeout(() => {
        if (empezo) return
        solas = true
        avisar()
        const inicio = performance.now()
        reloj = setInterval(() => escribir(DESDE + ((performance.now() - inicio) * fps) / 1000), 1000 / fps)
      }, ESPERA)
    })

    return () => {
      vigente = false
      dejar()
      clearTimeout(reloj)
      clearInterval(reloj)
      for (const renglon of renglones) renglon.style.clipPath = ''
    }
  }, [escrito])

  return [cursorRef, escrito]
}
