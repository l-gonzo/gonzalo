# Portafolio con personaje animado (React)

Necesitas Node.js 20.19 o superior de la rama 20, o 22.12 en adelante.

```bash
npm install
npm run dev
```

Abre http://localhost:5173. Cada push a `main` publica el sitio en
https://l-gonzo.github.io/gonzalo/ (`.github/workflows/pages.yml`).

- Textos (español e inglés) y enlaces: `src/perfil.js`
- Secciones y orden del menú: `src/Secciones.jsx`
- Animación: `src/personaje`
- Estilos: `src/estilos`
- Frames en reposo (1920x1440): `public/frames`
- Movimientos: `public/clips`; qué hace en cada sección: `GESTOS` en `src/usePersonaje.js`
- Copia reducida para teléfonos: `public/ligera`

## Revisión

```bash
npx playwright install chromium   # solo la primera vez
npm run lint
npm test
```

## Movimientos

Para agregar o reemplazar uno (requiere FFmpeg y [uv](https://docs.astral.sh/uv/)):

```bash
npm run clip -- mi-video.mp4 nombre
```

Amplía el video al doble con Real-ESRGAN e iguala el color con el reposo. El video debe empezar
y terminar en la pose de reposo, con el mismo encuadre.

## Frames

El video original mide 1280x720. Los frames incluidos se ampliaron al doble con
Real-ESRGAN (modelo `realesr-general-x4v3`), un modelo que reconstruye bordes y detalle.

Para usar otro video (requiere FFmpeg):

```bash
npm run frames -- mi-video.mp4
```

Este comando reemplaza los frames incluidos y conserva la resolución del video, sin ampliarla.

Después de cambiar frames o movimientos, ejecuta `npm run ligera` para rehacer la copia de teléfonos.
