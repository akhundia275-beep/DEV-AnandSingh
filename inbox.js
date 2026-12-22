import { DatabaseSync } from 'node:sqlite'
import { existsSync } from 'node:fs'

const file = 'data/angaar.sqlite'
if (!existsSync(file)) {
  console.log('Start BBQ Brothers once to create its database.')
  process.exit(0)
}
const db = new DatabaseSync(file, { readOnly: true })
const orders = db.prepare('SELECT * FROM orders ORDER BY rowid DESC LIMIT 50').all()
const messages = db.prepare('SELECT * FROM messages ORDER BY rowid DESC LIMIT 50').all()
console.log('Latest orders and messages in UTC')
console.log(
  JSON.stringify(
    { orders: orders.map((row) => ({ ...row, items: JSON.parse(row.items) })), messages },
    null,
    2,
  ),
)
db.close()
