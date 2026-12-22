import express from 'express'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { createServer } from 'node:http'
import { createApp } from './api.js'

const dev = process.argv.includes('--dev')
const port = Number(process.env.PORT || 5173)
mkdirSync('data', { recursive: true, mode: 0o700 })
const { app } = createApp({
  dev,
  dbPath: 'data/angaar.sqlite',
  origin: process.env.PUBLIC_ORIGIN,
  whatsapp: process.env.WHATSAPP_NUMBER,
})
const server = createServer(app)
if (dev) {
  const { createServer: viteServer } = await import('vite')
  const vite = await viteServer({ server: { middlewareMode: true, hmr: { server } } })
  app.use(vite.middlewares)
} else {
  app.use('/assets', express.static('dist/assets', { immutable: true, maxAge: '1y', redirect: false }))
  app.use(express.static('dist', { redirect: false }))
  app.get(['/', '/menu', '/contact', '/about', '/cart'], (req, res) =>
    res.sendFile('index.html', { root: resolve('dist') }),
  )
}
server.listen(port, '127.0.0.1', () => console.log('BBQ Brothers at http://127.0.0.1:' + port))
