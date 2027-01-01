import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, statSync, createReadStream } from 'node:fs'
import { join, extname } from 'node:path'

const contentTypes: Record<string, string> = {
  '.json': 'application/json',
  '.pdf': 'application/pdf',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.zip': 'application/zip',
}

function serveLocalContent(): Plugin {
  const contentDir = join(process.cwd(), 'content')
  const sources: Record<string, string[]> = {
    '/data/': [join(contentDir, 'data'), join(contentDir, 'photo')],
    '/docs/': [join(contentDir, 'docs')],
    '/files/': [join(contentDir, 'files')],
  }

  return {
    name: 'serve-local-content',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = decodeURIComponent((req.url ?? '').split('?')[0])
        const prefix = Object.keys(sources).find((p) => url.startsWith(p))
        if (!prefix) return next()

        const name = url.slice(prefix.length)
        if (!name || name.includes('..') || name.includes('/') || name.includes('\\')) return next()

        for (const dir of sources[prefix]) {
          const file = join(dir, name)
          if (existsSync(file) && statSync(file).isFile()) {
            res.setHeader('Content-Type', contentTypes[extname(file).toLowerCase()] ?? 'application/octet-stream')
            createReadStream(file).pipe(res)
            return
          }
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), serveLocalContent()],
  server: {
    port: 5175,
    strictPort: true,
  },
})