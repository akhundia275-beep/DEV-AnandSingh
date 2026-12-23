import { chromium } from 'playwright'
import { createApp } from '../api.js'
import express from 'express'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { resolve } from 'node:path'

const { app, db } = createApp({ dbPath: ':memory:' })
app.use(express.static('dist', { redirect: false }))
app.get(['/', '/menu', '/cart', '/contact', '/about'], (req, res) => res.sendFile('index.html', { root: resolve('dist') }))
const server = app.listen(0, '127.0.0.1')
await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 880 }, hasTouch: width < 600 })
    page.setDefaultTimeout(4500)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    const button = (name) => page.getByRole('button', { name, exact: true })
    const visit = async (name) => {
      if (width < 600) await button('Toggle navigation').click()
      await page.locator('header').getByRole('link', { name, exact: true }).click()
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    }
    await page.goto(url + '/?table=03')
    assert.match(await page.title(), /BBQ Brothers.*Sector 132, Noida/)
    await page.locator('.hero h1').waitFor()
    const opening = page.locator('.bbqOpening')
    await opening.waitFor()
    assert.equal(await opening.evaluate((el) => getComputedStyle(el).pointerEvents), 'none')
    assert.equal(await opening.locator('.kindle').count(), 5)
    assert.equal(await page.locator('.hero img').count(), 1)
    assert.equal(await page.locator('#menu article img[src]').count(), 55)
    const openingTime = await opening.evaluate(el => {
      const timing = el.getAnimations()[0].effect.getTiming()
      return {hold:timing.delay, fade:timing.duration}
    })
    assert.ok(openingTime.hold >= 2000 && openingTime.fade > 0)
    if (width === 390) await page.touchscreen.tap(8, 8)
    await opening.waitFor({ state: 'detached', timeout: 3500 })
    const fonts = await page.evaluate(async () => {
      await document.fonts.ready
      return [200, 800].map((weight) => document.fonts.check(weight + ' 16px Gilroy', 'BBQ Brothers'))
    })
    assert.deepEqual(fonts, [true, true])
    assert.equal(
      await page
        .getByRole('link', { name: 'BBQ Brothers' })
        .locator('img')
        .evaluate((img) => img.naturalWidth),
      192,
    )

    const embers = page.locator('.embers')
    await embers.locator('svg').waitFor()
    const initialFrame = await embers.innerHTML()
    await page.waitForFunction((frame) => document.querySelector('.embers').innerHTML !== frame, initialFrame)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.locator('.embers[data-motion=paused]').waitFor()
    await page.locator('.hero[data-autoplay=false]').waitFor()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.locator('.embers[data-motion=playing]').waitFor()
    assert.equal(await page.locator('.dishCaption,.menuShortcut,.pager,.flame,.grillIcon').count(), 0)
    assert.equal(await page.getByRole('button', { name: /pause|play animation/i }).count(), 0)
    const hero = page.locator('.hero')
    assert.equal(await hero.locator('.flourish .nonveg').count(), 1)
    assert.equal(await page.locator('.home article').count(), 55)
    assert.equal((await hero.boundingBox()).width, width)
    assert.equal((await hero.boundingBox()).y, 0)
    const firstPhoto = hero.locator('img[data-visible=true]')
    await firstPhoto.evaluate((img) => img.decode())
    assert.ok(await firstPhoto.evaluate((img) => img.naturalWidth > 1000))
    await hero.locator('.actions').hover()
    await page.locator('.hero[data-autoplay=false]').waitFor()
    await page.mouse.move(1, 1)
    await page.locator('.hero[data-autoplay=true]').waitFor()
    const start = Date.now()
    await page.locator('.hero[data-dish="fish-tikka"]').waitFor({ timeout: 13000 })
    assert.ok(Date.now() - start > 8500)
    await hero.locator('img[data-visible=true][src="/hero/fish-tikka.webp"]').waitFor()

    await page.keyboard.press('ArrowLeft')
    await page.locator('.hero[data-dish="tandoori"]').waitFor()
    await page.keyboard.press('ArrowLeft')
    await page.locator('.hero[data-dish="mutton-seekh"]').waitFor()
    await page.keyboard.press('ArrowRight')
    await hero.getByRole('button', { name: 'Add Chicken Tandoori to cart' }).click()
    await hero.getByRole('button', { name: 'Decrease Chicken Tandoori' }).click()
    await page.locator('.hero[data-autoplay=false]').waitFor()
    await page.mouse.move(width * 0.8, 220)
    await page.mouse.down()
    await page.mouse.move(width * 0.51, 220, { steps: 6 })
    await page.mouse.up()
    await button('View details for Fish Tikka').click()
    await page.locator('dialog .meta .nonveg').waitFor()
    await page.locator('.hero[data-autoplay=false]').waitFor()
    await page.locator('.embers[data-motion=paused]').waitFor()
    await button('Rotate').click()
    assert.match(await page.locator('.spinPlate img').getAttribute('style'), /90deg/)
    await page.locator('dialog').getByLabel('Add Fish Tikka to cart').click()
    await button('Close').click()
    await page.locator('.hero[data-autoplay=true]').waitFor()
    await page.locator('.hero').getByRole('button', { name: 'Save Fish Tikka' }).click()

    const menu = page.locator('#menu')
    const menuLink = page
      .locator(width < 600 ? '.dock' : 'header')
      .getByRole('link', { name: 'Menu', exact: true })
    await menuLink.click()
    await page.waitForURL(/#menu$/)
    await page.waitForFunction(() => document.querySelector('#menu').getBoundingClientRect().top < 110)
    assert.equal(new URL(page.url()).pathname, '/')
    await page.locator('.hero[data-autoplay=false]').waitFor()
    await menu.locator('article[data-reveal=shown]').first().waitFor()
    const last = menu.locator('article').last()
    assert.equal(await last.getAttribute('data-reveal'), 'pending')
    await last.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await page.waitForFunction(() =>
      document
        .querySelector('article[data-dish=drinks]')
        .getAnimations()
        .some((a) => a.animationName === 'revealDish'),
    )
    await menu.evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
    await page.getByRole('heading', { name: 'Our menu' }).waitFor()
    await menu
      .locator('article img[src]')
      .first()
      .evaluate((img) => img.decode())
    assert.equal(await page.locator('article').count(), 55)
    assert.equal(await page.locator('article .cover .veg').count(), 18)
    assert.equal(await page.locator('article .cover .nonveg').count(), 37)
    assert.equal(await page.locator('article[data-dish=egg-megal] .nonveg').count(), 1)
    assert.equal(await page.locator('article[data-dish=veg-sandwich] .veg').count(), 1)
    await button('Veg only').click()
    assert.equal(await page.locator('article').count(), 18)
    assert.equal(await page.locator('article .nonveg').count(), 0)
    await button('Open Roomali Roti').click()
    await page.locator('dialog .meta .veg').waitFor()
    await button('Close').click()
    await button('Veg only').click()
    if (width < 600) {
      const jump = page.locator('.categoryJump button')
      const picker = page.getByRole('dialog', { name: 'Categories' })
      const centered = async (element) => {
        const box = await element.boundingBox()
        assert.ok(Math.abs(box.x + box.width / 2 - width / 2) < 1)
      }
      await centered(jump)
      await jump.tap()
      await picker.waitFor()
      await page.waitForFunction(
        () => document.querySelector('.categoryPicker')?.getAnimations({ subtree: true }).length === 0,
      )
      await centered(picker)
      assert.equal(await picker.locator('.categoryTiles button[aria-pressed=false]').count(), 11)
      assert.ok(
        await picker.evaluate(
          (el) => el.scrollWidth === el.clientWidth && el.scrollHeight === el.clientHeight,
        ),
      )
      await picker.getByRole('button', { name: 'Hot & Cold Beverages' }).tap()
      assert.equal(await page.locator('article').count(), 6)
      await centered(jump)
      await jump.focus()
      await page.keyboard.press('Enter')
      await picker.waitFor()
      assert.equal(await page.locator(':focus').textContent(), 'Hot & Cold Beverages')
      await page.keyboard.press('Escape')
      await picker.waitFor({ state: 'hidden' })
      assert.ok(await jump.evaluate((el) => el === document.activeElement))
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await jump.click()
      assert.equal(await picker.evaluate((el) => el.getAnimations({ subtree: true }).length), 0)
      await page.keyboard.press('ArrowUp')
      assert.equal(await page.locator(':focus').textContent(), 'Breads')
      await page.keyboard.press('Home')
      await page.keyboard.press('Enter')
      await picker.waitFor({ state: 'hidden' })
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      assert.equal(await page.locator('article').count(), 55)
    }
    await button('Chicken').click()
    assert.equal(await page.locator('article').count(), 11)
    await button('All').click()
    await button('Saved').click()
    await page.getByRole('heading', { name: 'Saved dishes' }).waitFor()
    assert.equal(await page.locator('article').count(), 1)
    assert.equal(await page.locator('article .nonveg').count(), 1)
    await button('Saved').click()
    await page.getByRole('heading', { name: 'Our menu' }).waitFor()
    const search = page.getByRole('searchbox', { name: 'Search dishes' })
    await search.fill('tandoori chicken')
    assert.equal(await page.locator('article').count(), 1)
    await button('Clear search').click()
    assert.equal(await search.inputValue(), '')
    assert.ok(await search.evaluate((input) => document.activeElement === input))
    assert.equal(await page.locator('article').count(), 55)
    await search.fill('tandoori chicken')
    await menu.getByLabel('Add Chicken Tandoori to cart').click()
    await search.fill('roomali')
    await button('Add Roomali Roti to cart').click()
    await page.reload()
    await page.getByRole('link', { name: 'Cart, 3 items' }).click()
    assert.equal(await opening.count(), 0)
    await button('Remove Roomali Roti').waitFor()
    assert.equal(await page.locator('.cartDish .veg').count(), 1)
    assert.equal(await page.locator('.cartDish .nonveg').count(), 2)
    await button('Remove Roomali Roti').click()
    await button('Increase Chicken Tandoori').click()
    await button('Save demo order').click()
    await page.getByText(/Table 03 · Order/).waitFor()
    assert.equal(db.prepare('SELECT total FROM orders ORDER BY rowid DESC LIMIT 1').get().total, 1335)
    await visit('About')
    await page.getByRole('heading', { name: 'About BBQ Brothers' }).waitFor()
    await page.getByRole('heading', { name: 'Vegetarian specials' }).waitFor()
    await page.getByText(/Kathal Dum Biryani/).waitFor()
    for (const [name, role, file] of [
      ['Rajeev Singh', 'Founder', 'rajeev-singh'],
      ['Atul Sharma', 'Co-Founder', 'atul-sharma-standing'],
    ]) {
      const profile = page.locator('figure').filter({ hasText: name })
      await profile.scrollIntoViewIfNeeded()
      const image = profile.getByRole('img', { name })
      assert.equal(await image.getAttribute('src'), '/people/' + file + '.webp')
      await image.evaluate((el) => el.decode())
      await page.waitForFunction(
        (el) => getComputedStyle(el).animationName === 'settlePortrait',
        await image.elementHandle(),
      )
      if (width === 1440) {
        await image.hover()
        await page.waitForFunction(
          (el) => new DOMMatrix(getComputedStyle(el).transform).a > 1.03,
          await image.elementHandle(),
        )
        await page.mouse.move(0, 0)
      }
      assert.equal(await profile.locator('figcaption span').textContent(), role + ' of BBQ Brothers')
    }
    await page.getByRole('heading', { name: 'Meet Our Managers', exact: true }).waitFor()
    await page.getByRole('heading', { name: 'Meet Our Chefs', exact: true }).waitFor()
    assert.equal(await page.locator('.staffPortrait[data-reveal=pending]').count(), 6)
    const names = ['Pawan Sharma', 'Vishal Parashar', 'Anil', 'Hariom', 'Brajmohan', 'Dharampal']
    assert.deepEqual(await page.locator('.staffName > span').allTextContents(), names)
    assert.deepEqual(await page.locator('.staffName small').allTextContents(), [
      'Junior Manager',
      'Manager',
      'Junior Chef',
      'Main Chef',
      'Junior Chef',
      'Main Chef',
    ])
    for (const role of ['manager', 'chef']) {
      const block = page.locator('.hosts section[aria-labelledby="' + role + '-title"]')
      await block.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const portraits = block.locator('.staffPortrait[data-reveal=shown]')
      const count = role === 'manager' ? 2 : 4
      await portraits.nth(count - 1).waitFor()
      assert.equal(await portraits.count(), count)
      for (const portrait of await portraits.all()) {
        const image = portrait.locator('img')
        await image.evaluate((img) => img.decode())
        const name = await portrait.getAttribute('aria-label')
        assert.equal(
          await image.getAttribute('src'),
          '/people/' + name.toLowerCase().replace(' ', '-') + '.webp',
        )
      }
      assert.equal(await portraits.evaluateAll((items) => new Set(items.map((el) => el.offsetTop)).size), 1)
    }
    const managers = await page.locator('.managerGroup').boundingBox()
    const kitchen = await page.locator('.chefSection').boundingBox()
    assert.ok(managers.y + managers.height <= kitchen.y)
    const garden = page.locator('.staffGarden')
    assert.equal(await garden.locator('span').count(), 9)
    assert.equal(await garden.evaluate((el) => el.getAnimations({ subtree: true }).length), 9)
    await garden.evaluate(async (el) => {
      const image = new Image()
      image.src = getComputedStyle(el.firstElementChild).backgroundImage.split('"')[1]
      await image.decode()
    })
    assert.equal(await page.locator('.chefGroup').count(), 1)
    const group = page.locator('.chefGroup button')
    const times = await group.evaluateAll((cards) =>
      cards.map((card) => parseFloat(card.style.getPropertyValue('--delay'))),
    )
    assert.equal(new Set(times).size, 4)
    assert.equal(await group.evaluateAll((cards) => new Set(cards.map((card) => card.offsetTop)).size), 1)
    for (const chef of await group.all()) {
      if (width < 600) await chef.tap()
      else await chef.hover()
      assert.equal(await chef.getAttribute('aria-pressed'), 'true')
      assert.equal(await page.locator('.chefGroup [aria-pressed=true]').count(), 1)
    }
    if (width < 600) await group.last().tap()
    else await page.mouse.move(0, 0)
    for (const name of names) {
      const portrait = button(name)
      await portrait.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
      const nameEl = await portrait.locator('.staffName').elementHandle()
      await page.waitForFunction((el) => getComputedStyle(el).opacity === '0', nameEl)
      if (width < 600) await portrait.tap()
      else await portrait.hover()
      await page.waitForFunction((el) => getComputedStyle(el).opacity === '1', nameEl)
      assert.ok(
        await nameEl.evaluate((label) => {
          const box = label.getBoundingClientRect()
          const frame = label.closest('.staffFrame').getBoundingClientRect()
          return box.left >= frame.left && box.right <= frame.right && box.bottom <= frame.bottom + 1
        }),
        name + ' label fits inside the portrait frame',
      )
      if (width < 600) await portrait.tap()
      else await page.mouse.move(0, 0)
      await page.waitForFunction((el) => getComputedStyle(el).opacity === '0', nameEl)
    }
    await page.locator('.hosts .textLink').first().focus()
    await page.keyboard.press('Tab')
    assert.equal(await button('Pawan Sharma').getAttribute('aria-pressed'), 'true')
    await page.keyboard.press('Escape')
    assert.equal(await button('Pawan Sharma').getAttribute('aria-pressed'), 'false')
    assert.ok(
      await page
        .locator('.staffPortrait')
        .evaluateAll((items) =>
          items.every(
            (item) =>
              Math.abs(
                item.parentElement.getBoundingClientRect().bottom - item.getBoundingClientRect().bottom,
              ) < 1,
          ),
        ),
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(
      () => document.querySelector('.staffGarden').getAnimations({ subtree: true }).length === 0,
    )
    assert.equal(
      await page.locator('.founders').evaluate((el) => el.getAnimations({ subtree: true }).length),
      0,
    )
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    // Test the embed request without depending on Google's availability.
    await page.route('https://www.google.com/maps?*', (route) =>
      route.fulfill({ contentType: 'text/html', body: '<p>Landmark map</p>' }),
    )
    await page.getByRole('link', { name: 'Get in touch' }).click()
    await page.getByRole('heading', { name: 'Get in touch' }).waitFor()
    const address = await page.locator('address').innerText()
    assert.match(address, /Near The Royale Palace Banquet/)
    assert.match(address, /Sector 132, Noida, Uttar Pradesh 201304/)
    const map = page.locator('.locationMap iframe')
    await map.scrollIntoViewIfNeeded()
    await map.contentFrame().getByText('Landmark map').waitFor()
    const embed = new URL(await map.getAttribute('src'))
    const mapsLink = page.getByRole('link', { name: 'Open in Google Maps' })
    const mapsUrl = new URL(await mapsLink.getAttribute('href'))
    assert.equal(embed.searchParams.get('output'), 'embed')
    assert.equal(
      embed.searchParams.get('q'),
      'The Royale Palace Banquet, Sector 132, Noida, Uttar Pradesh 201304, India',
    )
    assert.equal(mapsUrl.origin + mapsUrl.pathname, 'https://www.google.com/maps/search/')
    assert.equal(mapsUrl.searchParams.get('query'), embed.searchParams.get('q'))
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
    await page.getByLabel('Your name').fill('Test')
    await page.getByLabel('Email address').fill('test@example.com')
    await page.getByLabel('Message').fill('Can I reserve a table?')
    await button('Send message').click()
    await page.getByText('Message received').waitFor()

    await page.goto(url + '/menu?table=03')
    await page.waitForURL(/#menu$/)
    await page.locator('#menu').waitFor()
    await page.waitForFunction(() => document.querySelector('#menu').getBoundingClientRect().top < 110)
    assert.equal(await page.locator('.home article').count(), 55)
    assert.deepEqual(errors, [])
    await page.close()
    console.log(width + 'px, menu, Lottie, cart, order and contact passed')
  }
} finally {
  await browser.close()
  server.close()
  db.close()
}
