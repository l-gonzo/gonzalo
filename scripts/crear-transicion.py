# /// script
# requires-python = ">=3.10"
# dependencies = ["torch", "numpy", "pillow"]
# ///
"""Crea public/clips/transicion: la cámara va del personaje a la pantalla de su laptop.

    npm run transicion -- entrar.mp4 salir.mp4
    npm run transicion                (solo vuelve a localizar la pantalla)

Los dos videos son el mismo recorrido, uno al revés del otro. Por eso se guarda una sola
secuencia, que el sitio recorre en ambos sentidos, y se promedian para quitar el ruido
de la compresión. La calidad se mejora igual que en `npm run clip` (Real-ESRGAN: 4x
reducido a 2x, 2560x1440) y el color se iguala con la pose base.

También localiza la pantalla de la laptop en cada frame, para que el contenido del sitio
se vea dentro de ella. Parte de ESQUINAS, medidas a mano: si cambian los videos, hay que
volver a medirlas. Todo queda anotado en src/personaje/datos/transicion.json.
"""
import importlib.util
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import torch
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
ANCHO, ALTO = 1280, 720
ORILLA = 148  # px a la izquierda del recorte normal del personaje

# Esquinas de la pantalla en algunos frames (desde 1), en un cuadro de 640x360: arriba a la
# izquierda y, desde ahí, en el sentido del reloj. Se ajustan solas a la orilla real.
ESQUINAS = {
    46: [(387, 177), (537, 220), (497, 352), (343, 309)],
    50: [(322, 155), (515, 195), (482, 350), (282, 304)],
    54: [(268, 138), (505, 167), (478, 342), (240, 300)],
    58: [(226, 123), (502, 146), (485, 335), (205, 300)],
    62: [(193, 104), (506, 125), (493, 338), (175, 302)],
    66: [(158, 84), (519, 101), (507, 335), (145, 309)],
    70: [(119, 60), (540, 72), (528, 340), (109, 317)],
    73: [(82, 30), (568, 41), (559, 347), (78, 329)],
    75: [(54, 12), (596, 20), (589, 355), (46, 344)],
}
ESCALA = 1280 / 640  # se mide en 1280x720

spec = importlib.util.spec_from_file_location("clip", RAIZ / "scripts/extraer-clip.py")
clip = importlib.util.module_from_spec(spec)
spec.loader.exec_module(clip)


def leer(video):
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps=24,scale={ANCHO}:{ALTO}:flags=lanczos",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True, check=True,
    )
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, ALTO, ANCHO, 3)


def ajustar_lado(gris, a, b, margen=9):
    """La recta (punto, dirección) de la orilla de la pantalla más cercana a la que va de a a b."""
    largo = np.linalg.norm(b - a)
    direccion = (b - a) / largo
    normal = np.array([-direccion[1], direccion[0]])
    s = np.linspace(0.12, 0.88, 60) * largo
    d = np.arange(-margen, margen + 0.5, 0.5)
    puntos = a + s[:, None, None] * direccion + d[None, :, None] * normal
    x = np.clip(np.rint(puntos[..., 0]).astype(int), 0, gris.shape[1] - 1)
    y = np.clip(np.rint(puntos[..., 1]).astype(int), 0, gris.shape[0] - 1)
    # Perfil promedio de dentro hacia fuera: la pantalla es más clara que su marco.
    cambio = np.abs(np.diff(gris[y, x], axis=1))
    mejores = d[cambio.argmax(1)] + 0.25
    for _ in range(4):  # recta por mínimos cuadrados, sin los puntos que se alejan
        pendiente, corte = np.polyfit(s, mejores, 1)
        error = np.abs(mejores - (pendiente * s + corte))
        buenos = error <= max(0.75, np.median(error) * 1.5)
        if buenos.all() or buenos.sum() < 20:
            break
        s, mejores = s[buenos], mejores[buenos]
    return a + corte * normal, direccion + pendiente * normal


def cruce(r, s):
    (p, u), (q, v) = r, s
    t = np.linalg.solve(np.stack([u, -v], 1), q - p)[0]
    return p + t * u


def localizar_pantalla():
    """Esquinas en cada frame, como fracción del ancho y del alto."""
    claves = sorted(ESQUINAS)
    pasos = np.arange(claves[0], claves[-1] + 1)
    medidas = np.array([ESQUINAS[k] for k in claves], float).reshape(len(claves), 8)
    guia = np.stack([np.interp(pasos, claves, medidas[:, c]) for c in range(8)], 1) * ESCALA
    ajustadas = []
    for paso, esquinas in zip(pasos, guia.reshape(-1, 4, 2)):
        img = Image.open(RAIZ / f"public/clips/transicion/frame_{paso:04d}.webp").convert("L")
        gris = np.asarray(img.resize((ANCHO, ALTO), Image.BOX), float)
        lados = [ajustar_lado(gris, esquinas[i], esquinas[(i + 1) % 4]) for i in range(4)]
        nuevas = np.array([cruce(lados[i - 1], lados[i]) for i in range(4)])
        lejos = np.linalg.norm(nuevas - esquinas, axis=1) > 14
        nuevas[lejos] = esquinas[lejos]
        ajustadas.append(nuevas.ravel())
    # Una curva suave en el tiempo quita el temblor de la medición.
    t = np.linspace(-1, 1, len(pasos))
    curvas = []
    for valores in np.array(ajustadas).T:
        buenos = np.ones(len(t), bool)
        for _ in range(3):
            curva = np.polyval(np.polyfit(t[buenos], valores[buenos], 6), t)
            error = np.abs(valores - curva)
            buenos = error <= max(1.5, 2.5 * np.median(error))
        curvas.append(curva)
    curvas = np.array(curvas).T / np.tile([ANCHO, ALTO], 4)
    return {"desde": int(pasos[0]) - 1, "esquinas": np.round(curvas, 4).tolist()}


def anotar(datos):
    archivo = RAIZ / "src/personaje/datos/transicion.json"
    datos = json.loads(archivo.read_text()) | datos if archivo.exists() else datos
    datos["pantalla"] = localizar_pantalla()
    filas = ",\n".join(f"      {json.dumps(fila)}" for fila in datos["pantalla"]["esquinas"])
    texto = json.dumps(datos | {"pantalla": {"desde": datos["pantalla"]["desde"], "esquinas": 0}}, indent=2)
    archivo.write_text(texto.replace('"esquinas": 0', f'"esquinas": [\n{filas}\n    ]') + "\n")


def main():
    if len(sys.argv) == 1:
        return anotar({})
    if len(sys.argv) != 3:
        sys.exit("Uso: npm run transicion -- entrar.mp4 salir.mp4")
    entrar, salir = leer(sys.argv[1]), leer(sys.argv[2])[::-1]
    if len(entrar) != len(salir) or np.abs(entrar[::20].astype(int) - salir[::20]).mean() > 3:
        sys.exit("Los videos no son el mismo recorrido en sentidos contrarios.")
    frames = [np.rint((a.astype(np.float32) + b) / 2).astype(np.uint8) for a, b in zip(entrar, salir)]
    while np.abs(frames[-1].astype(int) - frames[-2]).mean() < 0.3:
        frames.pop()

    dispositivo = "cuda" if torch.cuda.is_available() else "cpu"
    modelo = clip.cargar_modelo(dispositivo)
    referencia = Image.open(RAIZ / "public/frames/frame_0001.webp").convert("RGB")
    referencia = np.asarray(referencia, np.float32) / 255
    primero = clip.ampliar(modelo, frames[0], dispositivo)
    comun = primero[:, ORILLA * 2 : ORILLA * 2 + referencia.shape[1]]
    curvas = clip.curvas_de_color(comun, referencia)

    destino = RAIZ / "public/clips/transicion"
    destino.mkdir(parents=True, exist_ok=True)
    for viejo in destino.glob("frame_*.webp"):
        viejo.unlink()

    def guardar(i, img):
        img = clip.aplicar(curvas, img)
        img.save(destino / f"frame_{i:04d}.webp", quality=clip.CALIDAD, method=4)
        return np.asarray(img).mean((0, 1))

    with ThreadPoolExecutor(4) as hilos:
        tareas = []
        for i, frame in enumerate(frames, 1):
            tareas.append(hilos.submit(guardar, i, clip.ampliar(modelo, frame, dispositivo)))
            if i > 8:
                tareas[i - 9].result()  # limita la memoria ocupada
        color = [tarea.result() for tarea in tareas][-1]

    anotar({"total": len(frames), "ancho": ANCHO * 2, "alto": ALTO * 2})
    color = "#" + "".join(f"{round(c):02x}" for c in color)
    print(f"{len(frames)} frames, pantalla {color} ({dispositivo})")


if __name__ == "__main__":
    main()
