# Portafolio con personaje animado (React)

Necesitas Node.js 20.19 o superior de la rama 20, o 22.12 en adelante.

```bash
npm install
npm run dev
```

Abre http://localhost:5173. Cada push a `main` publica el sitio en
https://l-gonzo.github.io/ (`.github/workflows/pages.yml`).

- Textos: `src/perfil/es.js` y `src/perfil/en.js`; enlaces y tecnologías: `src/perfil/comun.js`
- Secciones y orden del dock: `src/secciones`
- Sistema de la laptop (barra, ventana y dock), controles, pantalla de carga e íconos: `src/componentes`
- Animación: `src/personaje`
- Estilos: `src/estilos`
- Frames en reposo (1920x1440): `public/frames`
- Movimientos: `public/clips`; cuáles hace: `src/hooks/usePersonaje.js`
- Transición a la laptop: `public/clips/transicion` y `src/personaje/camara.js`; se crea con `npm run transicion -- entrar.mp4 salir.mp4`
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

Después de cambiar frames, movimientos o la transición, ejecuta `npm run ligera` para rehacer la copia de teléfonos.
