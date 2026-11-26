import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

function nutrifieldApiPlugin(): Plugin {
  let cachedApp: ((req: any, res: any, next: any) => void) | null = null

  const attach = (server: { middlewares: { use: (fn: (req: any, res: any, next: any) => void) => void } }) => {
    server.middlewares.use(async (req, res, next) => {
      const url = req.url || ''
      if (!url.startsWith('/api')) {
        return next()
      }
      try {
        if (!cachedApp) {
          const mod = await import('./server/app.mjs')
          cachedApp = mod.createApiApp()
        }
        return cachedApp!(req, res, next)
      } catch (err) {
        return next(err)
      }
    })
  }

  return {
    name: 'nutrifield-api',
    configureServer: attach,
    configurePreviewServer: attach,
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), nutrifieldApiPlugin()],
  server: {
    host: '127.0.0.1',
    port: 5190,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 5190,
    strictPort: true,
  },
})
