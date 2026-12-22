import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Heart, Plus, Minus, X, Check, RotateCw, ShoppingBag } from 'lucide-react'
import { photo, money, demoPricing } from './menu'
import motion from './cloche.json'
import embers from './embers.json'

function Lottie({ data, className, paused = false }) {
  const box = useRef(null)
  const playback = useRef({ paused })
  useEffect(() => {
    playback.current.paused = paused
    playback.current.sync?.()
  }, [paused])
  useEffect(() => {
    let disposed = false,
      animation
    let visible = true
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const play = () => {
      if (!animation) return
      const running = !playback.current.paused && visible && !document.hidden && !reduce.matches
      if (reduce.matches) animation.goToAndStop(32, true)
      else if (running) animation.play()
      else animation.pause()
      box.current.dataset.motion = running ? 'playing' : 'paused'
    }
    playback.current.sync = play
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      play()
    })
    observer.observe(box.current)
    document.addEventListener('visibilitychange', play)
    import('lottie-web/build/player/lottie_light.min.js').then(({ default: lottie }) => {
      if (disposed) return
      animation = lottie.loadAnimation({
        container: box.current,
        renderer: 'svg',
        rendererSettings: {
          preserveAspectRatio: className === 'embers' ? 'xMidYMid slice' : 'xMidYMid meet',
        },
        loop: true,
        autoplay: false,
        animationData: structuredClone(data),
      })
      animation.setSubframe(true)
      play()
      reduce.addEventListener('change', play)
    })
    return () => {
      disposed = true
      playback.current.sync = undefined
      observer.disconnect()
      document.removeEventListener('visibilitychange', play)
      reduce.removeEventListener('change', play)
      animation?.destroy()
    }
  }, [data, className])
  return <span aria-hidden="true" className={className} ref={box} />
}
export const Cloche = () => <Lottie data={motion} className="cloche" />
export const Embers = ({ paused }) => <Lottie data={embers} className="embers" paused={paused} />

export function Dialog({ title, close, children, className, initialFocus }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    initialFocus?.current?.focus()
    return () => dialog.close()
  }, [initialFocus])
  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="dialogBody">
        <button className="circle close" aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  )
}

export function Price({ value }) {
  return (
    <span className="price">
      <strong>{money(value)}</strong>
      {demoPricing && <small>Sample price</small>}
    </span>
  )
}
export const dietLabel = (dish) => (dish.veg ? 'Veg' : 'Non-Veg')

export function DietMark({ dish, withLabel = false }) {
  const label = dietLabel(dish)
  return (
    <>
      <i
        className={dish.veg ? 'veg' : 'nonveg'}
        role="img"
        aria-label={label}
        aria-hidden={withLabel || undefined}
        title={label}
      />
      {withLabel && label}
    </>
  )
}

export function Meta({ dish }) {
  return (
    <div className="meta">
      <span>
        <DietMark dish={dish} withLabel />
      </span>
      <span>{dish.category}</span>
    </div>
  )
}
export function Choice({ dish, cart, change, small = false }) {
  const count = cart[dish.id] || 0
  return count ? (
    <div className={'stepper ' + (small ? 'small' : '')}>
      <button aria-label={'Decrease ' + dish.name} onClick={() => change(dish.id, -1)}>
        <Minus size={17} />
      </button>
      <b aria-live="polite">{count}</b>
      <button aria-label={'Increase ' + dish.name} disabled={count >= 10} onClick={() => change(dish.id, 1)}>
        <Plus size={17} />
      </button>
    </div>
  ) : (
    <button
      className={'primary ' + (small ? 'small' : '')}
      aria-label={'Add ' + dish.name + ' to cart'}
      onClick={() => change(dish.id, 1)}
    >
      <ShoppingBag size={small ? 18 : 20} />
      {!small && 'Add to cart'}
    </button>
  )
}

export function Favorite({ dish, saved, save }) {
  const active = saved.includes(dish.id)
  return (
    <button
      aria-label={(active ? 'Unsave ' : 'Save ') + dish.name}
      aria-pressed={active}
      className="circle fav"
      onClick={() => save(dish.id)}
    >
      <Heart size={21} fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}

export function DishDetails({ dish, close, ...props }) {
  const [angle, rotate] = useState(0)
  const [topView, showTop] = useState(false)
  const last = useRef(null)
  const position = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect()
    return (Math.atan2(e.clientY - top - height / 2, e.clientX - left - width / 2) * 180) / Math.PI
  }
  const release = () => {
    last.current = null
  }
  return (
    <Dialog title={dish.name} close={close}>
      <div className="spinView" data-dish={dish.id}>
        <span className="detailTitle">Details</span>
        {!topView && (
          <>
            <img className="detailFood" src={photo(dish)} alt={dish.name} />
          </>
        )}
        <div
          className="spinPlate"
          hidden={!topView}
          role="img"
          aria-label={dish.name}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            last.current = position(e)
          }}
          onPointerMove={(e) => {
            if (last.current === null) return
            const next = position(e)
            const delta = next - last.current
            rotate((old) => old + delta)
            last.current = next
          }}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <img
            src={photo(dish)}
            alt=""
            draggable="false"
            style={{ transform: 'rotate(' + angle + 'deg) scale(1.02)' }}
          />
        </div>
        <button
          className="rotate"
          onClick={() => {
            showTop(true)
            rotate((old) => old + 90)
          }}
        >
          <RotateCw size={16} />
          Rotate
        </button>
        {topView && (
          <button
            className="rotate reset"
            onClick={() => {
              showTop(false)
              rotate(0)
            }}
          >
            Front view
          </button>
        )}
      </div>
      <div className="detailBody">
        <div className="detailName">
          <h2>{dish.name}</h2>
          <Price value={dish.price} />
        </div>
        <p>{dish.description}</p>
        <Meta dish={dish} />
        <p className="allergy">
          Photos and descriptions are illustrative. Ask our team about ingredients and allergies before
          ordering.
        </p>
        <div className="actions">
          <Choice dish={dish} {...props} />
          <Favorite dish={dish} {...props} />
        </div>
      </div>
    </Dialog>
  )
}
export function TablePicker({ table, setTable, close }) {
  const [value, setValue] = useState(table)
  return (
    <Dialog title="Your table" close={close}>
      <form
        className="detailBody"
        onSubmit={(e) => {
          e.preventDefault()
          setTable(value.padStart(2, '0'))
          close()
        }}
      >
        <Cloche />
        <h2>Your table</h2>
        <label>
          Table number
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            inputMode="numeric"
            pattern="0?[1-9]|[1-9][0-9]"
            title="Table number from 1 to 99"
            required
            maxLength={2}
          />
        </label>
        <button className="primary">
          Save table <Check size={18} />
        </button>
      </form>
    </Dialog>
  )
}
