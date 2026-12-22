import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createApp } from '../api.js'

const { app, db } = createApp({ dbPath: ':memory:' })
const server = app.listen(0, '127.0.0.1')
await once(server, 'listening')
after(() => {
  server.close()
  db.close()
})
const base = 'http://127.0.0.1:' + server.address().port + '/api/'
const post = (path, body, headers = {}) =>
  fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  })
const order = {
  table: '07',
  items: [
    { id: 'fish-tikka', qty: 2 },
    { id: 'tandoori', qty: 1 },
  ],
  note: "Don't add chilli",
}

test('all 55 poster items are present in 11 sections with unique IDs and working photos', async () => {
  const menu = await (await fetch(base + 'menu')).json()
  assert.equal(menu.length, 55)
  assert.equal(new Set(menu.map((d) => d.id)).size, 55)
  assert.equal(new Set(menu.map((d) => d.category)).size, 11)
  const { existsSync } = await import('node:fs')
  for (const d of menu) {
    assert.ok(d.price > 0 && Number.isInteger(d.price))
    assert.ok(existsSync('public/menu/' + d.id + '.webp'))
  }
})
test('computes total from trusted prices and persists order', async () => {
  const res = await post('orders?wa=12345678901', order)
  assert.equal(res.status, 201)
  const data = await res.json()
  assert.equal(data.total, 1185)
  assert.equal(data.demo, true)
  assert.equal(data.whatsapp, null)
  assert.equal(db.prepare('SELECT note FROM orders WHERE id=?').get(data.id).note, order.note)
})
test('rejects invalid orders and client prices', async () => {
  for (const bad of [
    { total: 10 },
    { items: [] },
    { items: [{ id: 'tandoori', price: 1, qty: 1 }] },
    { items: [{ id: 'tandoori', qty: 11 }] },
    { items: [{ id: 'tandoori', qty: -1 }] },
    { items: [{ id: 'fake', qty: 1 }] },
    { items: Array(2).fill(order.items[0]) },
    { table: '00' },
  ])
    assert.equal((await post('orders', { ...order, ...bad })).status, 400)
})
test('rejects bad origins, wrong media type and large bodies', async () => {
  assert.equal((await post('orders', order, { origin: 'https://example.com' })).status, 403)
  assert.equal((await post('orders', order, { 'Content-Type': 'text/plain' })).status, 415)
  assert.equal((await post('orders', { note: 'a'.repeat(9000) })).status, 413)
})
test('validates contact and keeps data private', async () => {
  const message = { name: 'Test', email: 'test@example.org', message: 'Table for five?' }
  assert.equal((await post('contact', { ...message, email: 'invalid' })).status, 400)
  assert.equal((await post('contact', message)).status, 201)
  assert.equal(db.prepare('SELECT name FROM messages').get().name, 'Test')
  for (const path of ['contact', 'orders']) assert.equal((await fetch(base + path)).status, 404)
})
test('production responses negotiate lossless compression', async () => {
  for (const encoding of ['br', 'gzip']) {
    const response = await fetch(base + 'menu', { headers: { 'Accept-Encoding': encoding } })
    assert.equal(response.headers.get('content-encoding'), encoding)
    assert.equal((await response.json()).length, 55)
  }
})
test('sends CSP and throttles excessive requests', async () => {
  const res = await fetch(base + 'menu')
  assert.match(res.headers.get('content-security-policy'), /script-src 'self'/)
  assert.match(res.headers.get('content-security-policy'), /frame-src https:\/\/www\.google\.com\/maps(;|$)/)
  assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'none'/)
  for (let i = 0; i < 45; i++) await fetch(base + 'menu')
  assert.equal((await fetch(base + 'menu')).status, 429)
})
