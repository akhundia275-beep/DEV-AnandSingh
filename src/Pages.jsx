import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, ShoppingBag, Clock3, MapPin, Check, Trash2, Plus } from 'lucide-react'
import { Choice, Cloche, DietMark } from './controls'
import { dishes, money, photo } from './menu'
import { observeReveals } from './reveal'
import './about.css'
import { asset, pages, service } from './seo.js'

function useRequest(endpoint) {
  const [busy, pending] = useState(false)
  const [error, fail] = useState('')
  const [result, finish] = useState(null)
  async function submit(payload) {
    if (busy) return
    pending(true)
    fail('')
    try {
      const res = await fetch((pages ? service : '') + '/api/' + endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        fail(data.error)
        return
      }
      finish(data)
      return data
    } catch {
      fail('Could not reach the restaurant. Please check your connection.')
    } finally {
      pending(false)
    }
  }
  return { submit, busy, error, result, reset: () => finish(null) }
}

export function Cart({ cart, change, table, setTable, clear, details, receipt, setReceipt }) {
  const { submit, busy, error } = useRequest('orders')
  const [note, setNote] = useState('')
  const items = dishes.filter((d) => cart[d.id] > 0)
  const total = items.reduce((s, d) => s + cart[d.id] * d.price, 0)
  async function checkout(event) {
    event.preventDefault()
    const data = await submit({ table, note, items: items.map((d) => ({ id: d.id, qty: cart[d.id] })) })
    if (data) {
      setReceipt(data)
      clear()
      window.scrollTo(0, 0)
    }
  }
  if (!items.length)
    return (
      <main className="page empty">
        {receipt ? (
          <>
            <Check size={46} />
            <h1>
              Demo order <em>saved</em>
            </h1>
            <p>
              Table {receipt.table} · Order #{receipt.id.slice(0, 8).toUpperCase()} · {money(receipt.total)}
            </p>
            <p>Sample prices only. No food will be prepared and no payment is due.</p>
            {receipt.whatsapp && (
              <a
                className="primary"
                href={
                  'https://wa.me/' +
                  receipt.whatsapp +
                  '?text=' +
                  encodeURIComponent('My table ' + receipt.table + ' order reference is ' + receipt.id + '.')
                }
                target="_blank"
                rel="noreferrer"
              >
                Share on WhatsApp
              </a>
            )}
          </>
        ) : (
          <>
            <ShoppingBag size={45} />
            <h1>
              Your cart is <em>empty</em>
            </h1>
            <p>Choose a dish from the menu to start your order.</p>
          </>
        )}
        <Link className="primary" to="/#menu">
          Browse menu <ArrowRight size={18} />
        </Link>
      </main>
    )
  return (
    <main className="page">
      <h1>
        Your <em>Cart</em>
      </h1>
      <div className="checkout">
        <fieldset disabled={busy}>
          {items.map((d) => (
            <div className="cartRow" key={d.id}>
              <button className="cartDish" onClick={() => details(d)}>
                <img alt="" src={photo(d)} />
                <span>
                  <DietMark dish={d} /> {d.name}
                  <small>{money(d.price)} each</small>
                </span>
              </button>
              <Choice dish={d} cart={cart} change={change} small />
              <b>{money(cart[d.id] * d.price)}</b>
              <button aria-label={'Remove ' + d.name} onClick={() => change(d.id, -10)}>
                <Trash2 size={18} />
              </button>
            </div>
          ))}
          <Link className="textLink" to="/#menu">
            Add more dishes <ArrowRight size={17} />
          </Link>
        </fieldset>
        <form className="panel" onSubmit={checkout}>
          <h2>Demo order</h2>
          <p>All prices are samples. This preview saves a test order only.</p>
          <label>
            Table number
            <input
              placeholder="Enter your table number"
              required
              inputMode="numeric"
              pattern="0?[1-9]|[1-9][0-9]"
              title="Table number from 1 to 99"
              maxLength={2}
              value={table}
              onChange={(e) => setTable(e.target.value)}
            />
          </label>
          <label>
            Kitchen note (optional)
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={240}
              placeholder="Any special requests?"
            />
          </label>
          <div className="total">
            Sample total <strong>{money(total)}</strong>
          </div>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save demo order'}
            <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </main>
  )
}

const founders = [
  { name: 'Rajeev Singh', role: 'Founder', portrait: asset('people/rajeev-singh.webp') },
  { name: 'Atul Sharma', role: 'Co-Founder', portrait: asset('people/atul-sharma-standing.webp') },
]

const managers = [
  { name: 'Pawan Sharma', role: 'Junior Manager', src: asset('people/pawan-sharma.webp') },
  { name: 'Vishal Parashar', role: 'Manager', src: asset('people/vishal-parashar.webp') },
]

const chefs = [
  { name: 'Anil', role: 'Junior Chef', src: asset('people/anil.webp') },
  { name: 'Hariom', role: 'Main Chef', src: asset('people/hariom.webp') },
  { name: 'Brajmohan', role: 'Junior Chef', src: asset('people/brajmohan.webp') },
  { name: 'Dharampal', role: 'Main Chef', src: asset('people/dharampal.webp') },
]

function FloatingVegetables() {
  return (
    <div className="staffGarden" aria-hidden="true">
      {['chilli', 'basil', 'tomato', 'onion', 'lime', 'pepper', 'coriander', 'cherry', 'greenChilli'].map(
        (ingredient) => (
          <span key={ingredient} className={ingredient} />
        ),
      )}
    </div>
  )
}

function StaffFrame({ people, className }) {
  const [active, setActive] = useState(null)
  return (
    <div className={`staffFrame ${className}`}>
      {people.map(({ src, name, role }, position) => (
        <button
          key={name}
          type="button"
          className="staffPortrait"
          data-position={position}
          aria-label={name}
          aria-description={role}
          aria-pressed={active === name}
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') setActive(name)
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') setActive(null)
          }}
          onFocus={(event) => {
            if (event.target.matches(':focus-visible')) setActive(name)
          }}
          onBlur={() => setActive((current) => (current === name ? null : current))}
          onClick={() => setActive((current) => (current === name ? null : name))}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setActive(null)
          }}
        >
          <img src={src} alt={name + ', ' + role} loading="lazy" decoding="async" />
          <span className="staffName">
            <span>{name}</span>
            <small>{role}</small>
          </span>
          {className === 'managerGroup' && <Plus className="staffHint" aria-hidden="true" />}
        </button>
      ))}
    </div>
  )
}

export function About() {
  const story = useRef(null)
  useLayoutEffect(
    () =>
      observeReveals(story.current, '.founders > h2, .founder, .hosts section, .staffPortrait', {
        delay: 20,
        stagger: 48,
        maxDelay: 180,
        threshold: 0.12,
      }),
    [],
  )
  return (
    <main className="page story" ref={story}>
      <section className="split kitchen" aria-labelledby="about-title">
        <div>
          <div className="eyebrow">
            <Cloche />
            Our kitchen
          </div>
          <h1 id="about-title">
            About <em>BBQ Brothers</em>
          </h1>
          <p>
            At BBQ Brothers, we like a table with a little of everything. Pass around the smoky fish tikka,
            tear into warm naan and share a plate of chicken tandoori straight from the charcoal grill.
          </p>
          <h2 className="vegSpecials">
            <i className="veg" aria-hidden="true" /> Vegetarian specials
          </h2>
          <p>
            Lift the lid on our Kathal Dum Biryani for tender jackfruit layered with fragrant basmati. Try our
            Soya Chaap Biryani, or pair a plate of Chole Bhature with a hot cup of chai.
          </p>
          <Link className="primary" to="/#menu">
            Explore the menu <ArrowRight size={18} />
          </Link>
        </div>
        <img
          className="room"
          src={asset('restaurant.webp')}
          fetchPriority="high"
          width="870"
          height="1305"
          alt="BBQ Brothers dining room with candlelit tables and sandstone arches"
        />
      </section>
      <section className="founders" aria-labelledby="founders-title">
        <h2 id="founders-title">
          Meet Our <em>Founders</em>
        </h2>
        <div className="portraits">
          {founders.map(({ name, role, portrait }) => (
            <figure key={name} className="founder">
              <div className="founderPortrait">
                <img src={portrait} width="1080" height="1440" loading="lazy" alt={name} />
              </div>
              <figcaption>
                <h3>{name}</h3>
                <span>{role} of BBQ Brothers</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <div className="hosts">
        <section aria-labelledby="manager-title">
          <h2 id="manager-title">
            Meet Our <em>Managers</em>
          </h2>
          <p>Planning a family dinner? Our managers can help you find a table and pick dishes to share.</p>
          <Link className="textLink" to="/contact">
            Get in touch <ArrowRight size={17} />
          </Link>
          <StaffFrame className="managerGroup" people={managers} />
        </section>
        <section className="chefSection" aria-labelledby="chef-title">
          <FloatingVegetables />
          <h2 id="chef-title">
            Meet Our <em>Chefs</em>
          </h2>
          <p>
            Our four chefs tend the charcoal grill, layer the biryani and pull warm naan from the tandoor.
          </p>
          <Link className="textLink" to="/#menu">
            View the menu <ArrowRight size={17} />
          </Link>
          <StaffFrame className="chefGroup" people={chefs} />
        </section>
      </div>
    </main>
  )
}

const landmark = 'The Royale Palace Banquet'
const locality = 'Sector 132, Noida, Uttar Pradesh 201304'
const mapQuery = encodeURIComponent(`${landmark}, ${locality}, India`)

export function Contact() {
  const { submit, result, busy, error, reset } = useRequest('contact')
  return (
    <main className="page split contact">
      <div>
        <div className="eyebrow">
          <Cloche />
          BBQ Brothers
          <span className="ornament" />
        </div>
        <h1>
          Get in <em>touch</em>
        </h1>
        <p>Planning a celebration or have a question about the menu? Leave a message for our team.</p>
        <address className="visit">
          <MapPin aria-hidden="true" />
          <span>
            Near {landmark}
            <br />
            {locality}
          </span>
        </address>
        <div className="visit">
          <Clock3 aria-hidden="true" />
          Daily, noon to 11 PM
        </div>
        <figure className="locationMap">
          <iframe
            title={`Nearby landmark — ${landmark}, Sector 132, Noida`}
            src={`https://www.google.com/maps?q=${mapQuery}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer"
            allowFullScreen
          />
          <figcaption>
            <span>Nearby landmark</span>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open in Google Maps <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </figcaption>
        </figure>
      </div>
      {result ? (
        <div role="status" className="panel">
          <Check />
          <h2>Message received</h2>
          <button className="textLink" onClick={reset}>
            Send another message
          </button>
        </div>
      ) : (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault()
            submit(Object.fromEntries(new FormData(e.target)))
          }}
        >
          <label>
            Your name
            <input name="name" autoComplete="name" required maxLength={80} />
          </label>
          <label>
            Email address
            <input type="email" name="email" autoComplete="email" required maxLength={254} />
          </label>
          <label>
            Message
            <textarea name="message" required rows={5} minLength={5} maxLength={1200} />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="primary" disabled={busy}>
            {busy ? 'Sending…' : 'Send message'}
            <ArrowRight size={18} />
          </button>
        </form>
      )}
    </main>
  )
}
