# /// script
# requires-python = ">=3.10"
# dependencies = ["torch", "numpy", "pillow", "opencv-python-headless"]
# ///
"""Crea el giro de cabeza que sigue el cursor: public/clips/mirada.

    npm run mirada -- izquierda.mp4 derecha.mp4

Una sola secuencia: orilla izquierda → centro → orilla derecha. Amplía los
frames como `npm run clip` y genera intermedios con flujo óptico, los necesarios
para que la cabeza avance lo mismo en cada paso. Anota total y centro en
src/personaje/datos/mirada.json. Requiere FFmpeg y uv.
"""
import importlib.util
import json
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import cv2
import numpy as np
import torch
from PIL import Image

ruta = Path(__file__).with_name("extraer-clip.py")
spec = importlib.util.spec_from_file_location("extraer_clip", ruta)
clip = importlib.util.module_from_spec(spec)
spec.loader.exec_module(clip)

PASO = 1.7  # avance por frame (diferencia media de la zona de la cabeza)


def rango(de, a):
    return list(range(de, a + (1 if a > de else -1), 1 if a > de else -1))


# Frames de cada video, del centro hacia la orilla. A media ida parpadea, así
# que se usa el regreso al revés y luego el final de la ida.
IZQUIERDA = (3, rango(75, 54) + rango(25, 31))
DERECHA = (4, rango(56, 47) + rango(19, 30))


def flujo(a, b):
    """Movimiento de cada píxel de `a` hacia `b`, calculado a media resolución."""
    gris = [cv2.cvtColor(cv2.resize(x, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA),
                         cv2.COLOR_RGB2GRAY) for x in (a, b)]
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    dis.setFinestScale(0)
    campo = dis.calc(gris[0], gris[1], None)
    return cv2.resize(campo, (a.shape[1], a.shape[0])) * 2


def intermedio(a, b, ab, ba, t):
    """Frame en el instante `t` (0 a 1) entre `a` y `b`."""
    alto, ancho = a.shape[:2]
    y, x = np.mgrid[0:alto, 0:ancho].astype(np.float32)

    def mover(img, campo):
        return cv2.remap(img, x + campo[..., 0], y + campo[..., 1],
                         cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)

    hacia_a = -(1 - t) * t * ab + t * t * ba
    hacia_b = (1 - t) ** 2 * ab - t * (1 - t) * ba
    mezcla = (1 - t) * mover(a, hacia_a) + t * mover(b, hacia_b)
    return np.clip(np.rint(mezcla), 0, 255).astype(np.uint8)


def distancia(a, b):
    a, b = (cv2.resize(x[40:800, 460:1460], (250, 190), interpolation=cv2.INTER_AREA)
            .astype(np.float32) for x in (a, b))
    return float(np.abs(a - b).mean())


def main():
    if len(sys.argv) != 3 or not all(Path(v).is_file() for v in sys.argv[1:]):
        sys.exit("Uso: npm run mirada -- izquierda.mp4 derecha.mp4")
    dispositivo = "cuda" if torch.cuda.is_available() else "cpu"
    modelo = clip.cargar_modelo(dispositivo)
    centro = np.asarray(Image.open(clip.RAIZ / "public/frames/frame_0001.webp").convert("RGB"))
    referencia = centro.astype(np.float32) / 255

    def lado(video, primero, numeros):
        frames = clip.leer_video(video)
        curvas = clip.curvas_de_color(
            clip.ampliar(modelo, frames[primero - 1], dispositivo), referencia
        )
        return [
            np.asarray(clip.aplicar(curvas, clip.ampliar(modelo, frames[n - 1], dispositivo)))
            for n in numeros
        ]

    izquierda = lado(sys.argv[1], *IZQUIERDA)
    derecha = lado(sys.argv[2], *DERECHA)
    originales = izquierda[::-1] + [centro] + derecha

    pasos = [distancia(a, b) for a, b in zip(originales, originales[1:])]
    recorrido = np.concatenate([[0], np.cumsum(pasos)])
    medio = len(izquierda)

    def metas(desde, hasta):
        largo = recorrido[hasta] - recorrido[desde]
        return np.linspace(recorrido[desde], recorrido[hasta], round(largo / PASO) + 1)

    hasta_centro = metas(0, medio)
    todas = np.concatenate([hasta_centro, metas(medio, len(originales) - 1)[1:]])

    destino = clip.RAIZ / "public/clips/mirada"
    destino.mkdir(parents=True, exist_ok=True)
    for viejo in destino.glob("frame_*.webp"):
        viejo.unlink()

    def crear(i):
        """Escribe los frames cuya meta cae entre los originales i e i+1."""
        a, b = originales[i], originales[i + 1]
        campos = None
        for n, meta in enumerate(todas, 1):
            t = float((meta - recorrido[i]) / pasos[i])
            ultima = i == len(pasos) - 1 and n == len(todas)
            if not (-1e-6 <= t < 1 - 1e-6 or ultima):
                continue
            if t < 0.04 or t > 0.96:  # casi un original: se usa sin tocar
                img = a if t < 0.5 else b
            else:
                campos = campos or (flujo(a, b), flujo(b, a))
                img = intermedio(a, b, *campos, t)
            Image.fromarray(img).save(
                destino / f"frame_{n:04d}.webp", quality=clip.CALIDAD, method=4)

    with ThreadPoolExecutor(6) as hilos:
        list(hilos.map(crear, range(len(pasos))))

    datos = {"total": len(todas), "centro": len(hasta_centro) - 1}
    escritos = len(list(destino.glob("frame_*.webp")))
    assert escritos == datos["total"], f"Se escribieron {escritos} de {datos['total']} frames"
    (clip.RAIZ / "src/personaje/datos/mirada.json").write_text(json.dumps(datos, indent=2) + "\n")
    print(f"mirada: {datos}")


if __name__ == "__main__":
    main()
