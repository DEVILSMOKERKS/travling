import { useEffect, useRef, useState } from 'react'

const STATS = [
  { id: 'trekkers', target: 4800, suffix: '+', label: 'Trekkers Guided Safely', decimals: 0 },
  { id: 'routes', target: 15, suffix: '+', label: 'Curated Himalayan Routes', decimals: 0 },
  { id: 'leaders', target: 100, suffix: '%', label: 'Certified Local Leaders', decimals: 0 },
  { id: 'rating', target: 4.9, suffix: '★', label: 'Average Trail Rating', decimals: 1 },
]

function AnimatedNumber({ target, suffix, decimals }) {
  const [value, setValue] = useState(target)
  const [hasAnimated, setHasAnimated] = useState(false)
  const elRef = useRef(null)

  useEffect(() => {
    const node = elRef.current
    if (!node || hasAnimated) return undefined
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced || typeof IntersectionObserver === 'undefined') {
      return undefined
    }

    let rafId = 0
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return
        setHasAnimated(true)
        observer.disconnect()
        const duration = 900
        const start = performance.now()
        const tick = (now) => {
          const progress = Math.max(0, Math.min(1, (now - start) / duration))
          const eased = 1 - Math.pow(1 - progress, 3)
          setValue(target * eased)
          if (progress < 1) rafId = requestAnimationFrame(tick)
          else setValue(target)
        }
        rafId = requestAnimationFrame(tick)
      },
      { threshold: 0.25 }
    )
    observer.observe(node)
    return () => {
      observer.disconnect()
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [target, hasAnimated])

  const formatted = decimals > 0
    ? value.toFixed(decimals)
    : Math.round(value).toLocaleString('en-IN')

  return (
    <strong ref={elRef} className="stat-number">
      {formatted}{suffix}
    </strong>
  )
}

export default function StatsCounter() {
  return (
    <section className="stats-strip" aria-label="Himalayan Trails key numbers" id="home-values">
      <div className="container stats-grid">
        {STATS.map((stat) => (
          <div className="stat-card" key={stat.id}>
            <AnimatedNumber target={stat.target} suffix={stat.suffix} decimals={stat.decimals} />
            <span>{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
