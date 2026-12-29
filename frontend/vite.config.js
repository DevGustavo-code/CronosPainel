import path from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  server: {
    // em desenvolvimento, as chamadas /api vão para o PHP
    proxy: { '/api': process.env.API_URL ?? 'http://localhost:8080' },
  },
})
