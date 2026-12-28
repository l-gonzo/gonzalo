import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './', // rutas relativas: funciona en la raíz o en una subcarpeta
  plugins: [react()],
})
