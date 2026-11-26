import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import { createApiApp } from './app.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.join(__dirname, '..', 'dist')
const port = Number(process.env.PORT || 5190)

const app = createApiApp()

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { maxAge: '1d' }))
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

const host = process.env.HOST || '0.0.0.0'

app.listen(port, host, () => {
  console.log(`Nutrifield full-stack server running at http://${host}:${port}`)
})
