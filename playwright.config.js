import { defineConfig } from '@playwright/test'

const PUERTO = 4180

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  workers: 5, // con más, el personaje va lento y fallan las pruebas que miden tiempo
  timeout: 45_000,
  reporter: 'list',
  use: { baseURL: `http://localhost:${PUERTO}`, viewport: { width: 1440, height: 810 } },
  webServer: {
    command: `npx vite build && npx vite preview --port ${PUERTO} --strictPort`,
    port: PUERTO,
  },
})
