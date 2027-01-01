import { cloudflare } from '@cloudflare/vite-plugin'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [cloudflare()],
  server: {
    // Desliga o CORS automático do Vite para que as requisições (incluindo OPTIONS)
    // cheguem direto no middleware cors() do seu src/index.ts (Hono)
    cors: false,
  },
  build: {
    minify: true
  }
})