import { useEffect, useLayoutEffect, useState } from 'react'
import { asset, pages, setMetadata } from './seo.js'
import { Link, NavLink, Navigate, Routes, Route, useLocation } from 'react-router-dom'
import {
  ArrowUp,
  ChevronDown,
  Menu as MenuIcon,
  ShoppingBag,
  Utensils,
  X,
  Heart,
  House,
  BookOpen,
  MessageCircle,
} from 'lucide-react'
import { Home } from './Home'
import { Opening } from './Opening'
import { Cart, About, Contact } from './Pages'
import { TablePicker, DishDetails } from './controls'
import { dishes, tablePattern } from './menu'
import '@fontsource-variable/urbanist/wght.css'
import './fonts.css'
import './style.css'
import './grill.css'

function read(key) {
  try {
    return JSON.parse(localStorage.getItem('angar-' + key))
  } catch {
    return null
  }
}
function getTable() {
  if (import.meta.env.SSR) return ''
  const q = new URLSearchParams(window.location.search).get('table')
  if (tablePattern.test(q)) return q.padStart(2, '0')
  try {
    return sessionStorage.getItem('angar-table') || ''
  } catch {
    return ''
  }
}

function Footer() {
  const { search } = useLocation()
  function backToTop() {
    document.querySelector('header .brand')?.focus({ preventScroll: true })
    window.scrollTo({
      top: 0,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <footer className="siteFooter">
      <div className="footerRow">
        <div className="footerBrand">
          <img
            src={asset(pages ? 'brand.webp' : 'bbq-brothers-192.png')}
            width="62"
            height="62"
            alt="BBQ Brothers"
          />
          <div>
            <p>Grilled with love, served with pride.</p>
            <Link to="/contact">Sector 132, Noida · Near The Royale Palace Banquet</Link>
          </div>
        </div>
        <nav aria-label="Footer">
          <Link to={{ pathname: '/', search }}>Home</Link>
          <Link to={{ pathname: '/', search, hash: '#menu' }}>Menu</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </div>
      <div className="footerRow footerBase">
        <small>© 2027 BBQ Brothers. All rights reserved.</small>
        <button type="button" onClick={backToTop} aria-label="Back to top">
          <span>Back to top</span>
          <ArrowUp size={17} />
        </button>
      </div>
    </footer>
  )
}

export function App() {
  const { pathname: route, search, hash, key } = useLocation()
  const pathname = route.replace(/\/$/, '') || '/'
  const favoritePage = pathname === '/' && hash === '#saved'
  const [pastHero, setPastHero] = useState(false)
  const inMenu = pathname === '/' && pastHero
  const [table, setTable] = useState(getTable)
  const [picker, showTable] = useState(false)
  const [open, toggle] = useState(false)
  const [selected, select] = useState(0)
  const [view, details] = useState(null)
  const [receipt, setReceipt] = useState(null)
  const [saved, setSaved] = useState(() => {
    const ids = read('saved')
    return Array.isArray(ids) ? dishes.map((d) => d.id).filter((id) => ids.includes(id)) : []
  })
  const [cart, setCart] = useState(() => {
    const data = read('cart')
    return Object.fromEntries(
      dishes
        .filter(({ id }) => Number.isInteger(data?.[id]) && data[id] > 0 && data[id] <= 10)
        .map(({ id }) => [id, data[id]]),
    )
  })
  useEffect(() => {
    try {
      localStorage.setItem('angar-cart', JSON.stringify(cart))
      localStorage.setItem('angar-saved', JSON.stringify(saved))
      sessionStorage.setItem('angar-table', tablePattern.test(table) ? table : '')
    } catch {
      /* State remains usable with storage disabled. */
    }
  }, [cart, saved, table])
  useLayoutEffect(() => {
    toggle(false)
    details(null)
    const target = document.getElementById('menu')
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    if (target && (hash === '#menu' || hash === '#saved')) {
      target.focus({ preventScroll: true })
      target.scrollIntoView({ behavior })
    } else {
      window.scrollTo({ top: 0, behavior: target ? behavior : 'instant' })
    }
    setMetadata(pathname)
  }, [pathname, hash, key])
  useEffect(() => {
    const hero = document.querySelector('.hero')
    if (!hero) return
    const observer = new IntersectionObserver(([entry]) => setPastHero(entry.intersectionRatio < 0.5), {
      threshold: 0.5,
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [pathname])
  const sectionLink = (name, icon) => {
    const active =
      name === 'Home'
        ? pathname === '/' && !inMenu
        : inMenu && (name === 'Saved' ? favoritePage : !favoritePage)
    const hash = name === 'Home' ? '' : '#' + name.toLowerCase()
    return (
      <Link
        key={name}
        to={{ pathname: '/', search, hash }}
        onClick={() => toggle(false)}
        aria-current={active ? 'location' : undefined}
        className={active ? 'active' : ''}
      >
        {icon}
        {name}
      </Link>
    )
  }
  const change = (id, delta) => {
    setReceipt(null)
    setCart((old) => ({ ...old, [id]: Math.max(0, Math.min(10, (old[id] || 0) + delta)) }))
  }
  const save = (id) => setSaved((old) => (old.includes(id) ? old.filter((v) => v !== id) : [...old, id]))
  const count = Object.values(cart).reduce((n, q) => n + q, 0)
  const controls = { cart, change, saved, save, details }
  const bag = (
    <Link
      className="cartBtn"
      to="/cart"
      aria-label={'Cart, ' + count + ' items'}
      onClick={() => toggle(false)}
    >
      <ShoppingBag size={20} />
      <span>Cart</span>
      <b key={count}>{count}</b>
    </Link>
  )
  return (
    <>
      {!pages && <Opening />}
      <header className={pathname === '/' ? (inMenu ? 'overHero overMenu' : 'overHero') : undefined}>
        <div className="bar">
          <Link className="brand" to="/" onClick={() => toggle(false)}>
            <img alt="" src={asset(pages ? 'brand.webp' : 'bbq-brothers-192.png')} width="64" height="64" />
            <span>
              BBQ <em>Brothers</em>
            </span>
          </Link>
          <nav className={open ? 'open' : ''} aria-label="Main">
            {sectionLink('Home')}
            {sectionLink('Menu')}
            {['About', 'Contact'].map((n) => (
              <NavLink key={n} onClick={() => toggle(false)} to={'/' + n.toLowerCase()}>
                {n}
              </NavLink>
            ))}
          </nav>
          <div className="tools">
            <button
              className="tableBtn"
              onClick={() => {
                showTable(true)
                toggle(false)
              }}
            >
              <Utensils size={17} />
              {tablePattern.test(table) ? 'Table ' + table.padStart(2, '0') : 'Set table'}
              <ChevronDown size={14} />
            </button>
            <Link className="circle savedLink" aria-label="Saved dishes" to="/#saved">
              <Heart size={20} />
              {saved.length > 0 && <i />}
            </Link>
            {bag}
            <button
              className="burger"
              aria-label="Toggle navigation"
              aria-expanded={open}
              onClick={() => toggle(!open)}
            >
              {open ? <X /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>
      <Routes>
        <Route
          path="/"
          element={
            <Home
              savedPage={favoritePage}
              selected={selected}
              select={select}
              covered={Boolean(view || picker || open)}
              {...controls}
            />
          }
        />
        <Route
          path="/menu"
          element={
            <Navigate
              replace
              to={{
                pathname: '/',
                search,
                hash: new URLSearchParams(search).has('saved') ? '#saved' : '#menu',
              }}
            />
          }
        />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route
          path="/cart"
          element={
            <Cart
              {...controls}
              table={table}
              setTable={setTable}
              clear={() => setCart({})}
              receipt={receipt}
              setReceipt={setReceipt}
            />
          }
        />
        <Route
          path="*"
          element={
            <main className="page empty">
              <h1>Page not found</h1>
              <Link to="/" className="primary">
                Return home
              </Link>
            </main>
          }
        />
      </Routes>
      <Footer />
      <nav className="dock" aria-label="Quick navigation" onClick={() => toggle(false)}>
        {sectionLink('Home', <House />)}
        {sectionLink('Menu', <BookOpen />)}
        {bag}
        {sectionLink('Saved', <Heart />)}
        <NavLink to="/contact">
          <MessageCircle />
          Contact
        </NavLink>
      </nav>
      {picker && <TablePicker table={table} setTable={setTable} close={() => showTable(false)} />}
      {view && <DishDetails dish={view} close={() => details(null)} {...controls} />}
    </>
  )
}
