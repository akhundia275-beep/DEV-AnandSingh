import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ChevronDown, Heart, LayoutGrid, Search, X, ScrollText } from 'lucide-react'
import { Choice, Dialog, DietMark, dietLabel, Favorite, Embers, Price } from './controls'
import { dishes, findDish, photo, money, categories } from './menu'
import { asset, pages, heroSet, heroSizes } from './seo.js'
import { observeReveals } from './reveal'

const featured = ['tandoori', 'fish-tikka', 'mutton-dum', 'momos', 'mutton-seekh'].map(findDish)
const slideDuration = 9000
const icons = [
  'tandoori',
  'fish-tikka',
  'chicken-tikka',
  'mutton-seekh',
  'bread-omelette',
  'momos',
  'rogan',
  'mutton-dum',
  'naan',
  'kathal',
  'samosa',
  'mojito',
]
const iconPhoto = (i) => (pages ? asset('icons/' + icons[i] + '.webp') : photo(findDish(icons[i])))
function DishGrid({ items, details, ...props }) {
  return (
    <div className="grid">
      {items.map((d) => (
        <article key={d.id} data-dish={d.id}>
          <Favorite dish={d} {...props} />
          <button
            className="preview"
            aria-label={'Open ' + d.name}
            aria-description={dietLabel(d)}
            onClick={() => details(d)}
          >
            <span className="cover">
              <img
                src={photo(d)}
                loading="lazy"
                fetchPriority="low"
                decoding="async"
                alt={d.name}
                draggable="false"
              />
              <DietMark dish={d} />
            </span>
            <h4>{d.name}</h4>
          </button>
          <div className="cardPrice">
            <Price value={d.price} />
            <Choice dish={d} {...props} small />
          </div>
        </article>
      ))}
    </div>
  )
}
export function Home({ selected, select, covered, savedPage, ...props }) {
  return (
    <main className="home">
      <Hero selected={selected} select={select} covered={covered} {...props} />
      <Menu key={String(savedPage)} savedPage={savedPage} {...props} />
    </main>
  )
}

function Hero({ selected, select, details, covered, ...props }) {
  const dish = featured[selected]
  const hero = useRef(null)
  const [visible, setVisible] = useState(false)
  const [reduce, setReduce] = useState(
    () => !import.meta.env.SSR && matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [pressed, setPressed] = useState(false)
  const [ordering, setOrdering] = useState(false)
  const [keyboardFocus, setKeyboardFocus] = useState(false)
  const [loaded, setLoaded] = useState({})
  const [lastPhoto, setLastPhoto] = useState(null)
  const [upcoming, setUpcoming] = useState(null)
  // The browser may finish downloading the preloaded slide before hydration.
  const markReady = (img) => {
    if (img?.complete && img.naturalWidth && !loaded[img.dataset.slide]) {
      const id = img.dataset.slide
      setLoaded((current) => (current[id] ? current : { ...current, [id]: true }))
    }
  }
  const paused = covered || !visible
  const autoplay = Boolean(loaded[dish.id]) && !(paused || pressed || ordering || keyboardFocus || reduce)
  const title = dish.name.split(' ')
  const first = title.shift()
  const drag = useRef(null)
  const skipClick = useRef(false)
  const step = (delta) => select((selected + delta + featured.length) % featured.length)
  useEffect(() => {
    if (loaded[dish.id]) setLastPhoto(dish)
  }, [dish, loaded])
  // Warm just the next slide after the current one has settled.
  useEffect(() => {
    if (!autoplay) return
    const timer = setTimeout(() => setUpcoming(featured[(selected + 1) % featured.length]), 950)
    return () => clearTimeout(timer)
  }, [autoplay, selected])
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const motionChanged = () => setReduce(media.matches)
    let onScreen = false
    const update = () => setVisible(onScreen && !document.hidden)
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.intersectionRatio >= 0.35
        update()
      },
      { threshold: 0.35 },
    )
    observer.observe(hero.current)
    media.addEventListener('change', motionChanged)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', motionChanged)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  // Give every new selection or resumed visit a complete viewing interval.
  useEffect(() => {
    if (!autoplay) return
    const timer = window.setTimeout(() => {
      if (!document.hidden && !drag.current) select((selected + 1) % featured.length)
    }, slideDuration)
    return () => window.clearTimeout(timer)
  }, [autoplay, selected, select])

  useEffect(() => {
    const key = (e) => {
      if (
        paused ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        (e.target !== document.body && !hero.current.contains(e.target))
      )
        return
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault()
        step(e.key === 'ArrowRight' ? 1 : -1)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [selected, paused])
  const down = (e) => {
    skipClick.current = false
    if (e.button === 0) {
      setPressed(true)
      drag.current = [e.clientX, e.clientY]
      const capture = e.target.closest('button, a') || e.currentTarget
      capture.setPointerCapture(e.pointerId)
    }
  }
  const move = (e) => {
    if (!drag.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const dx = Math.max(-1, Math.min(1, (e.clientX - drag.current[0]) / 180))
    e.currentTarget.style.setProperty('--swipe', dx)
  }
  const up = (e) => {
    setPressed(false)
    e.currentTarget.style.removeProperty('--swipe')
    if (!drag.current) return
    const dx = e.clientX - drag.current[0]
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - drag.current[1])) {
      skipClick.current = true
      step(dx < 0 ? 1 : -1)
    }
    drag.current = null
  }

  return (
    <section
      ref={hero}
      data-dish={dish.id}
      className="hero"
      data-paused={paused}
      data-autoplay={autoplay}
      aria-label="Chef’s specials"
      aria-roledescription="carousel"
      onFocusCapture={(e) => setKeyboardFocus(e.target.matches(':focus-visible'))}
      onBlurCapture={() => setKeyboardFocus(false)}
      onPointerDown={down}
      onPointerUp={up}
      onPointerMove={move}
      onPointerCancel={(e) => {
        setPressed(false)
        drag.current = null
        e.currentTarget.style.removeProperty('--swipe')
      }}
      onClickCapture={(e) => {
        if (skipClick.current && e.detail) {
          e.preventDefault()
          e.stopPropagation()
          skipClick.current = false
        }
      }}
    >
      <button
        className="stage"
        aria-label={'View details for ' + dish.name}
        aria-description={dietLabel(dish) + ', sample price ' + money(dish.price)}
        onClick={() => details(dish)}
      >
        {featured
          .filter((item) => item === dish || item === upcoming || loaded[item.id])
          .map((item) => (
            <picture key={item.id}>
              {pages && <source type="image/avif" srcSet={heroSet(item.id, 'avif')} sizes={heroSizes} />}
              <img
                src={asset('hero/' + item.id + '.webp')}
                srcSet={heroSet(item.id)}
                sizes={pages ? heroSizes : undefined}
                data-slide={item.id}
                ref={markReady}
                onLoad={() => setLoaded((images) => ({ ...images, [item.id]: true }))}
                onError={(event) => {
                  const img = event.currentTarget
                  if (img.currentSrc.endsWith('.avif')) {
                    img.parentElement.querySelector('source')?.removeAttribute('srcset')
                    return
                  }
                  img.removeAttribute('srcset')
                  if (img.getAttribute('src') !== photo(item)) img.src = photo(item)
                  else setLoaded((images) => ({ ...images, [item.id]: true }))
                }}
                alt={item.name}
                aria-hidden={item !== dish}
                data-visible={item === (loaded[dish.id] || !lastPhoto ? dish : lastPhoto)}
                draggable="false"
                fetchPriority={item === dish ? 'high' : 'low'}
                decoding="async"
              />
            </picture>
          ))}
      </button>
      <Embers paused={paused} />
      <div className="intro">
        <div className="words" key={dish.id} aria-live={autoplay ? 'off' : 'polite'}>
          <h1>
            <span className="srOnly">BBQ Brothers in Sector 132, Noida · </span>
            {first} <em>{title.join(' ')}</em>
          </h1>
          <div className="flourish">
            <b>
              <DietMark dish={dish} withLabel />
            </b>
          </div>
          <p>
            {featured.map((item) => (
              <span key={item.id} aria-hidden={item !== dish}>
                {item.description}
              </span>
            ))}
          </p>
        </div>
      </div>
      <div
        className="actions"
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setOrdering(true)
        }}
        onPointerLeave={() => setOrdering(false)}
      >
        <Price value={dish.price} />
        <Choice dish={dish} {...props} />
        <Favorite dish={dish} {...props} />
      </div>
    </section>
  )
}

const categoryNames = ['All', ...categories]
const categoryLabel = (name) => (name === 'All' ? 'All categories' : name)

function CategoryPicker({ category, choose }) {
  const [open, setOpen] = useState(false)
  const selected = useRef(null)
  const close = () => setOpen(false)

  function moveFocus(event, index) {
    const grid = event.currentTarget.parentElement
    const columns = Number(getComputedStyle(grid).getPropertyValue('--columns'))
    const last = categoryNames.length - 1
    const next = {
      Home: 0,
      End: last,
      ArrowLeft: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index - columns,
      ArrowDown: index + columns,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    grid.children[next]?.focus()
  }
  return (
    <>
      <div className="categoryJump">
        <button aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
          <LayoutGrid size={16} aria-hidden="true" />
          {categoryLabel(category)}
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>
      {open && (
        <Dialog title="Categories" className="categoryPicker" close={close} initialFocus={selected}>
          <h2>Categories</h2>
          <div className="categoryTiles">
            {categoryNames.map((name, i) => (
              <button
                key={name}
                ref={name === category ? selected : null}
                aria-pressed={name === category}
                style={{ '--delay': i * 16 + 'ms' }}
                onKeyDown={(e) => moveFocus(e, i)}
                onClick={() => {
                  close()
                  choose(i)
                }}
              >
                <span>
                  <img src={iconPhoto(i)} alt="" />
                  {name === category && <Check size={14} aria-hidden="true" />}
                </span>
                {categoryLabel(name)}
              </button>
            ))}
          </div>
        </Dialog>
      )}
    </>
  )
}

function Menu({ savedPage, ...props }) {
  const menu = useRef(null)
  const [category, filter] = useState('All')
  const [search, setSearch] = useState('')
  const searchInput = useRef(null)
  const categoryRail = useRef(null)
  const choose = (i) => {
    filter(categoryNames[i])
    categoryRail.current.children[i].scrollIntoView({
      inline: 'center',
      block: 'nearest',
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  const [veg, vegOnly] = useState(false)
  const navigate = useNavigate()
  const terms = search.trim().toLowerCase().split(/\s+/)
  const results = dishes.filter(
    (d) =>
      (category === 'All' || d.category === category) &&
      (!veg || d.veg) &&
      (!savedPage || props.saved.includes(d.id)) &&
      terms.every((term) => [d.name, d.category, d.aliases].join(' ').toLowerCase().includes(term)),
  )

  useLayoutEffect(
    () => observeReveals(menu.current, 'article'),
    [category, search, veg, savedPage, props.saved],
  )

  return (
    <section id="menu" className="menuPage" ref={menu} aria-labelledby="menu-heading" tabIndex={-1}>
      <div className="browse">
        <div className="menuTitle">
          <h2 id="menu-heading">{savedPage ? 'Saved dishes' : 'Our menu'}</h2>
          <div className="search" role="search">
            <input
              ref={searchInput}
              type="search"
              aria-label="Search dishes"
              placeholder="Search dishes"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search size={20} aria-hidden="true" />
            {search && (
              <button
                className="clearSearch"
                aria-label="Clear search"
                onClick={() => {
                  setSearch('')
                  searchInput.current.focus()
                }}
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <CategoryPicker category={category} choose={choose} />
        <div ref={categoryRail} className="categories" role="group" aria-label="Menu categories">
          {categoryNames.map((name, i) => (
            <button key={name} aria-pressed={category === name} onClick={() => choose(i)}>
              <span>
                <img src={iconPhoto(i)} loading="lazy" fetchPriority="low" alt="" />
              </span>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div className="filters">
        <a className="poster" href={asset('menu-poster.webp')} target="_blank" rel="noreferrer">
          <ScrollText size={17} />
          Original menu
        </a>
        <button aria-pressed={veg} onClick={() => vegOnly(!veg)}>
          <i className="veg" aria-hidden="true" />
          Veg only
        </button>
        <button aria-pressed={savedPage} onClick={() => navigate(savedPage ? '/#menu' : '/#saved')}>
          <Heart size={16} />
          Saved
        </button>
      </div>
      <div className="menuInfo" role="status">
        {results.length} {results.length === 1 ? 'item' : 'items'} · All prices are samples
      </div>
      {categories.map((section) => {
        const items = results.filter((d) => d.category === section)
        return (
          items.length > 0 && (
            <section key={section} className="dishGroup">
              <h3>{section}</h3>
              <DishGrid items={items} {...props} />
            </section>
          )
        )
      })}
      {!results.length && (
        <div className="empty">
          <h2>{savedPage && !props.saved.length ? 'No saved dishes yet' : 'No dishes found'}</h2>
          <button
            className="primary"
            onClick={() => {
              filter('All')
              setSearch('')
              vegOnly(false)
              navigate('/#menu')
            }}
          >
            Show all dishes
          </button>
        </div>
      )}
    </section>
  )
}
