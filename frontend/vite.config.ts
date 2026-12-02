// Configuración de Vite: plugins de Vue y Tailwind, y de las pruebas con Vitest.
// Documentación: https://vite.dev/config/
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    // Las peticiones a /api se envían al backend de Express durante el desarrollo.
    proxy: { '/api': 'http://localhost:3000' },
  },
  // Lo mismo para la versión de preview (npm run build && npm run preview).
  preview: {
    proxy: { '/api': 'http://localhost:3000' },
  },
  test: {
    include: ['pruebas/**/*.test.ts'],
    environment: 'node',
    // En este equipo, el worker por defecto (forks) de Vitest 5 falla al cargar las pruebas.
    // vmThreads funciona bien y no cambia las pruebas.
    pool: 'vmThreads',
  },
})
