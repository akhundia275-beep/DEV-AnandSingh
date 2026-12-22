import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { dishes } from '../src/menu.js'

const site = 'https://akhundia275-beep.github.io/DEV-AnandSingh/'
const titles = new Set()
const descriptions = new Set()
const sitemap = readFileSync('docs/sitemap.xml', 'utf8')
for (const path of ['', 'contact/', 'about/', 'cart/']) {
  const html = readFileSync('docs/' + path + 'index.html', 'utf8')
  assert.equal(html.match(/<h1\b/g)?.length, 1)
  const title = html.match(/<title>(.*?)<\/title>/)[1]
  const description = html.match(/<meta name="description" content="([^"]+)"/)[1]
  assert.ok(title.includes('BBQ Brothers') && description)
  titles.add(title)
  descriptions.add(description)
  assert.ok(html.includes('rel="canonical" href="' + site + path + '"'))
  const restaurant = JSON.parse(
    html.match(/<script id="restaurant-data" type="application\/ld\+json">(.*?)<\/script>/)[1],
  )
  assert.equal(restaurant['@type'], 'Restaurant')
  assert.equal(restaurant.address.postalCode, '201304')
  assert.equal(sitemap.includes('<loc>' + site + path + '</loc>'), path !== 'cart/')
  if (path === 'cart/') assert.ok(html.includes('content="noindex,follow"'))
  for (const [, url] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) {
    const file = new URL(url, site).pathname
    assert.ok(file.startsWith('/DEV-AnandSingh/'), url)
    assert.ok(existsSync('docs/' + file.slice('/DEV-AnandSingh/'.length)), file)
  }
  if (!path) {
    assert.ok(!html.includes('<iframe'))
    assert.equal(html.match(/<article /g).length, dishes.length)
    for (const dish of dishes) assert.ok(html.includes('alt="' + dish.name.replaceAll('&','&amp;') + '"'), dish.name)
    assert.ok(html.includes('imagesrcset='))
    assert.ok(html.includes('fetchpriority="high"'))
  }
}
assert.equal(titles.size, 4)
assert.equal(descriptions.size, 4)
console.log('Static HTML, metadata, sitemap, local links and menu images passed')
