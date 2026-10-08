import { useEffect, useState } from 'react'
import './FilterBar.css'

interface Props {
  query: string
  onQuery: (q: string) => void
}

export function FilterBar({ query, onQuery }: Props) {
  const [scrolled, setScrolled] = useState(false)

  // Frost the toolbar only once content is scrolling underneath it.
  // rAF-throttled + change-guarded to keep scrolling smooth.
  useEffect(() => {
    let ticking = false
    const update = () => {
      ticking = false
      const next = window.scrollY > 8
      setScrolled((prev) => (prev === next ? prev : next))
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className={`toolbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="search">
        <span className="search-icon" aria-hidden="true">
          ⌕
        </span>
        <input
          type="search"
          placeholder="Search by name, brand or item code"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          aria-label="Search catalogue"
        />
      </div>
    </div>
  )
}
