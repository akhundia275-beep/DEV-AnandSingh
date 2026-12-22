import express from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import compression from 'compression'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { findDish, dishes, tablePattern, demoPricing } from './src/menu.js'

const plain = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .regex(/^[^\p{Cc}]*$/u)
const order = z.strictObject({
  table: z.string().regex(tablePattern),
  note: plain(240),
  items: z
    .array(
      z.strictObject({
        id: z.enum(dishes.map((d) => d.id)),
        qty: z.number().int().min(1).max(10),
      }),
    )
    .min(1)
    .max(dishes.length)
    .refine((items) => new Set(items.map((i) => i.id)).size === items.length),
})
const contact = z.strictObject({
  name: plain(80).min(1),
  email: z.email().max(254),
  message: z
    .string()
    .trim()
    .min(5)
    .max(1200)
    .regex(/^[^\x00-\x08\x0b-\x1f\x7f]*$/),
})

export function createApp({ dbPath, dev = false, origin, whatsapp }) {
  const app = express()
  if (!dev) app.use(compression())
  const db = new DatabaseSync(dbPath)
  db.exec(`CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, placed TEXT DEFAULT CURRENT_TIMESTAMP, table_no TEXT, items TEXT, total INTEGER, note TEXT
  );
  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY, received TEXT DEFAULT CURRENT_TIMESTAMP, name TEXT, email TEXT, message TEXT
  );`)
  const saveOrder = db.prepare('INSERT INTO orders(id, table_no, items, total, note) VALUES(?,?,?,?,?)')
  const saveMessage = db.prepare('INSERT INTO messages(id, name, email, message) VALUES(?,?,?,?)')

  app.disable('x-powered-by')
  app.use(
    helmet({
      contentSecurityPolicy: dev
        ? false
        : {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              connectSrc: ["'self'"],
              frameSrc: ['https://www.google.com/maps'],
              frameAncestors: ["'none'"],
              objectSrc: ["'none'"],
              upgradeInsecureRequests: null,
            },
          },
      strictTransportSecurity: origin?.startsWith('https://') ? undefined : false,
    }),
  )
  const api = express.Router()
  app.use('/api', api)
  api.use(
    rateLimit({
      windowMs: 60000,
      limit: 45,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { error: 'Please wait a minute before trying again.' },
    }),
  )
  api.use(
    (req, res, next) => {
      res.set('Cache-Control', 'no-store')
      const expected = origin || 'http://' + req.get('host')
      if (req.get('sec-fetch-site') === 'cross-site' || (req.get('origin') && req.get('origin') !== expected))
        return res.status(403).json({ error: 'Invalid origin.' })
      if (req.method === 'POST' && !req.is('application/json'))
        return res.status(415).json({ error: 'Expected JSON.' })
      next()
    },
    express.json({ limit: '8kb', inflate: false }),
  )

  api.get('/menu', (req, res) => res.json(dishes))
  api.post('/orders', (req, res) => {
    const input = order.safeParse(req.body)
    if (!input.success) return res.status(400).json({ error: 'Check your table, dish quantities and note.' })
    const { table, items, note } = input.data
    const lines = items.map(({ id, qty }) => ({
      id,
      qty,
      price: findDish(id).price,
      name: findDish(id).name,
      demo: demoPricing,
    }))
    const total = lines.reduce((sum, item) => sum + item.qty * item.price, 0)
    const id = randomUUID()
    saveOrder.run(id, table, JSON.stringify(lines), total, note)
    res.status(201).json({
      id,
      total,
      table,
      demo: demoPricing,
      whatsapp: !demoPricing && /^[1-9]\d{7,14}$/.test(whatsapp) ? whatsapp : null,
    })
  })
  api.post('/contact', (req, res) => {
    const input = contact.safeParse(req.body)
    if (!input.success) return res.status(400).json({ error: 'Please check your name, email and message.' })
    const { name, email, message } = input.data
    saveMessage.run(randomUUID(), name, email, message)
    res.status(201).json({ saved: true })
  })
  api.use((req, res) => res.status(404).json({ error: 'Not found.' }))
  api.use((err, req, res, next) => {
    const status = [400, 413, 415].includes(err.status) ? err.status : 500
    if (status === 500) console.error('Request failed', err.code)
    res
      .status(status)
      .json({ error: status === 500 ? 'Unable to save. Please try again.' : 'Invalid request.' })
  })
  return { app, db }
}
