import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './', // rutas relativas: en GitHub Pages el sitio vive en /gonzalo/
  plugins: [react()],
})
