import { useEffect, useState } from 'react'
import './opening.css'

function firstVisit() {
  if (location.pathname !== '/' || location.hash || matchMedia('(prefers-reduced-motion: reduce)').matches)
    return false
  try {
    return !sessionStorage.getItem('bbq-welcome')
  } catch {
    return true
  }
}

export function Opening() {
  const [visible, show] = useState(firstVisit)
  useEffect(() => {
    if (!visible) return
    try {
      sessionStorage.setItem('bbq-welcome', 'seen')
    } catch {
      // The component stays mounted across routes even without session storage.
    }
    const dismiss = () => show(false)
    const events = ['keydown', 'pointerdown', 'wheel', 'touchmove']
    events.forEach((type) => window.addEventListener(type, dismiss, { passive: true }))
    const finish = (event) => {
      if (event.target.classList?.contains('bbqOpening')) dismiss()
    }
    document.addEventListener('animationend', finish)
    return () => {
      document.removeEventListener('animationend', finish)
      events.forEach((type) => window.removeEventListener(type, dismiss))
    }
  }, [visible])
  if (!visible) return null
  return <Welcome />
}
export function Welcome() {
  return (
    <div className="bbqOpening" aria-hidden="true">
      <div className="openingMark">
        <img
          src={
            import.meta.env.BASE_URL +
            (import.meta.env.MODE === 'pages' ? 'brand.webp' : 'bbq-brothers-192.png')
          }
          width="144"
          height="144"
          alt=""
          fetchPriority="high"
        />
        <svg viewBox="0 0 220 100" fill="none">
          <defs>
            <linearGradient id="coalGlow" x2="0" y2="1">
              <stop stopColor="#ffe289" />
              <stop offset="1" stopColor="#ff6215" />
            </linearGradient>
          </defs>
          {[70, 90, 110, 130, 150].map((x, i) => (
            <g key={x} transform={`translate(${x},32)`}>
              <path
                className="kindle"
                style={{ animationDelay: -i * 99 + 'ms' }}
                fill="url(#coalGlow)"
                d="M0 0 Q-14 -3 -6 -19 Q-5 -13 -2 -12 Q3 -16 1 -26 Q18 -4 0 0Z"
              />
            </g>
          ))}
          <g stroke="#ffd295" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M52 34 H168 M59 40 C69 83 151 83 161 40Z M84 67 L70 92 M136 67 L150 92 M79 80 H141" />
            <path d="M77 48 Q84 58 100 59" opacity=".55" />
          </g>
        </svg>
        {Array.from({ length: 16 }, (_, i) => (
          <i
            key={i}
            style={{
              '--drift': (i % 2 ? 1 : -1) * (80 + ((i * 31) % 84)) + 'px',
              '--rise': -(45 + ((i * 43) % 146)) + 'px',
              animationDelay: 80 + ((i * 73) % 520) + 'ms',
            }}
          />
        ))}
      </div>
      <span>Grilled with love, served with pride.</span>
    </div>
  )
}
