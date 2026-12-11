import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000'
      }
    }
  },
  // Skip lightningcss CSS minification: bundled node_modules CSS uses modern
  // color syntax this older lightningcss build can't parse.
  build: {
    minify: false
  }
})
