import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base keeps GitHub Pages project sites working without a hardcoded repo name.
// Override with VITE_BASE_PATH=/operating-systems-study-guide/ when you want an absolute base.
const base = process.env.VITE_BASE_PATH || './'

export default defineConfig({
  base,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 4179,
  },
  preview: {
    host: '0.0.0.0',
    port: 4181,
  },
  build: {
    chunkSizeWarningLimit: 800,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'workbook', test: /src[\\/]data[\\/]workbook[\\/]/ }],
        },
      },
    },
  },
})
