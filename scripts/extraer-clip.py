# /// script
# requires-python = ">=3.10"
# dependencies = ["torch", "numpy", "pillow"]
# ///
"""Convierte un video en un movimiento del personaje, con más resolución.

    npm run clip -- video.mp4 nombre [primero ultimo] [amplio]

1. Recorta el video igual que los frames de reposo (960x720).
2. Lo amplía con Real-ESRGAN (realesr-general-x4v3): 4x reducido a 2x, 1920x1440.
3. Iguala el color con public/frames/frame_0001.webp para que no se note el cambio.
4. Guarda public/clips/<nombre>/ y anota el total en src/personaje/datos/clips.json.

Con `amplio` conserva además la orilla izquierda del video (2216x1440), para gestos
que se salen del recorte normal.

`primero` y `ultimo` (desde 1) recortan la duración. Requiere FFmpeg y uv;
con una GPU NVIDIA tarda alrededor de un minuto por video.
"""
import json
import subprocess
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import torch
from PIL import Image
from torch import nn
from torch.nn import functional as F

ANCHO, ALTO = 960, 720
ORILLA = 148  # px del video a la izquierda del recorte normal
CALIDAD = 92
RAIZ = Path(__file__).resolve().parent.parent
CACHE = Path.home() / ".cache" / "realesrgan"
URL = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/"


class SRVGGNetCompact(nn.Module):
    """Arquitectura de realesr-general-x4v3."""

    def __init__(self, canales=64, capas=32, escala=4):
        super().__init__()
        cuerpo = [nn.Conv2d(3, canales, 3, 1, 1), nn.PReLU(canales)]
        for _ in range(capas):
            cuerpo += [nn.Conv2d(canales, canales, 3, 1, 1), nn.PReLU(canales)]
        cuerpo.append(nn.Conv2d(canales, 3 * escala**2, 3, 1, 1))
        self.body = nn.ModuleList(cuerpo)
        self.escala = escala

    def forward(self, x):
        y = x
        for capa in self.body:
            y = capa(y)
        return F.pixel_shuffle(y, self.escala) + F.interpolate(x, scale_factor=self.escala)


def cargar_modelo(dispositivo):
    archivo = CACHE / "realesr-general-x4v3.pth"
    if not archivo.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        temporal = archivo.with_suffix(".tmp")
        urllib.request.urlretrieve(URL + archivo.name, temporal)
        temporal.rename(archivo)
    modelo = SRVGGNetCompact()
    modelo.load_state_dict(torch.load(archivo, map_location="cpu", weights_only=True)["params"])
    modelo.eval().to(dispositivo)
    return modelo.half() if dispositivo == "cuda" else modelo


def leer_video(video, amplio):
    ancho, x = (ANCHO + ORILLA, 0) if amplio else (ANCHO, ORILLA)
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps=24,crop={ancho}:{ALTO}:{x}:0",
         "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
        capture_output=True, check=True,
    )
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, ALTO, ancho, 3)


@torch.inference_mode()
def ampliar(modelo, frame, dispositivo):
    x = torch.from_numpy(frame.copy()).to(dispositivo).permute(2, 0, 1)[None]
    x = (x.half() if dispositivo == "cuda" else x.float()) / 255
    y = modelo(x).float()
    y = F.interpolate(y, scale_factor=0.5, mode="bicubic", antialias=True).clamp(0, 1)
    return y[0].permute(1, 2, 0).cpu().numpy()


def curvas_de_color(origen, referencia):
    """Por canal, la curva (creciente) que lleva los tonos de `origen` a `referencia`."""
    q = np.concatenate([np.linspace(0, 0.98, 60), np.linspace(0.981, 1, 20)])
    curvas = []
    for c in range(3):
        a, b = np.quantile(origen[..., c], q), np.quantile(referencia[..., c], q)
        a, unicos = np.unique(a, return_index=True)
        delta = np.clip(b[unicos] - a, -8 / 255, 8 / 255)
        curvas.append((a, a + delta))
    return curvas


def aplicar(curvas, img):
    canales = [np.interp(img[..., c], a, b) for c, (a, b) in enumerate(curvas)]
    # Un poco de ruido antes de redondear evita bandas en el fondo oscuro.
    y = np.stack(canales, -1) * 255
    y += np.random.default_rng(0).uniform(-0.5, 0.5, y.shape[:2] + (1,))
    return Image.fromarray(np.clip(np.rint(y), 0, 255).astype(np.uint8))


def main():
    args = sys.argv[1:]
    amplio = args[-1:] == ["amplio"]
    if amplio:
        args.pop()
    if len(args) not in (2, 4) or not Path(args[0]).is_file():
        sys.exit("Uso: npm run clip -- video.mp4 nombre [primero ultimo] [amplio]")
    video, nombre = args[:2]
    if not nombre.isalnum():
        sys.exit("El nombre solo puede llevar letras y números.")
    frames = leer_video(video, amplio)
    if len(args) == 4:
        frames = frames[int(args[2]) - 1 : int(args[3])]

    dispositivo = "cuda" if torch.cuda.is_available() else "cpu"
    modelo = cargar_modelo(dispositivo)
    referencia = Image.open(RAIZ / "public/frames/frame_0001.webp").convert("RGB")
    referencia = np.asarray(referencia, np.float32) / 255
    # El color se compara solo en la zona que comparten.
    primero = ampliar(modelo, frames[0], dispositivo)[:, -ANCHO * 2 :]
    curvas = curvas_de_color(primero, referencia)

    destino = RAIZ / "public/clips" / nombre
    destino.mkdir(parents=True, exist_ok=True)
    for viejo in destino.glob("frame_*.webp"):
        viejo.unlink()

    def guardar(i, img):
        aplicar(curvas, img).save(destino / f"frame_{i:04d}.webp", quality=CALIDAD, method=4)

    with ThreadPoolExecutor(4) as hilos:
        tareas = []
        for i, frame in enumerate(frames, 1):
            tareas.append(hilos.submit(guardar, i, ampliar(modelo, frame, dispositivo)))
            if i > 8:
                tareas[i - 9].result()  # limita la memoria ocupada
        for tarea in tareas:
            tarea.result()

    indice = RAIZ / "src/personaje/datos/clips.json"
    clips = json.loads(indice.read_text()) if indice.exists() else {}
    clips[nombre] = {"total": len(frames)} | ({"amplio": True} if amplio else {})
    indice.write_text(json.dumps(clips, indent=2) + "\n")
    print(f"{nombre}: {len(frames)} frames de {frames.shape[2] * 2}x{ALTO * 2} ({dispositivo})")


if __name__ == "__main__":
    main()
