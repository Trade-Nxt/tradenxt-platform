import { useEffect, useRef, useState } from 'react'
import { useCart } from '../cart/CartContext'
import './Header.css'

const FIRST_ADD_KEY = 'tradenxt.firstAdd.seen'

interface Props {
  onOpenEnquiry: () => void
  query: string
  onQuery: (q: string) => void
}

export function Header({ onOpenEnquiry, query, onQuery }: Props) {
  const { skuCount, unitCount } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [bump, setBump] = useState(false)
  const [firstGlow, setFirstGlow] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const prevUnits = useRef(unitCount)
  const searchWrapRef = useRef<HTMLDivElement | null>(null)
  const searchInputRef = useRef<HTMLInputElement | null>(null)

  // Compress + frost the header once the page is scrolled. rAF-throttled and
  // only updates state when the boolean actually flips, so scrolling stays
  // smooth (no per-event re-renders).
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

  // Feedback when the unit total grows (an item was added).
  useEffect(() => {
    if (unitCount > prevUnits.current) {
      setBump(true)
      const id = setTimeout(() => setBump(false), 560)
      // One-time glow the very first time anything is added.
      if (!localStorage.getItem(FIRST_ADD_KEY)) {
        setFirstGlow(true)
        localStorage.setItem(FIRST_ADD_KEY, '1')
        setTimeout(() => setFirstGlow(false), 2400)
      }
      prevUnits.current = unitCount
      return () => clearTimeout(id)
    }
    prevUnits.current = unitCount
  }, [unitCount])

  // When the header search opens (on sticky-scroll), focus it.
  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus()
  }, [searchOpen])

  // Collapse the header search on outside click when empty.
  useEffect(() => {
    if (!searchOpen) return
    const onDown = (e: MouseEvent) => {
      if (
        searchWrapRef.current &&
        !searchWrapRef.current.contains(e.target as Node) &&
        !query
      ) {
        setSearchOpen(false)
      }
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [searchOpen, query])

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container header-inner">
        {/* -- Back button + Logo lockup + portal title on the left -- */}
        <div className="portal-title">
          <a className="back-btn" href="/" aria-label="Back to TradeNXT home">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6"/>
            </svg>
          </a>
          <a className="brand" href="/" aria-label="TradeNXT home">
            <img
              className="brand-logo"
              // Base-aware so the logo resolves whether the app is served at
              // the root (dev, http://localhost:5173/) or under the platform's
              // `/eshop/` sub-path (prod single-origin). BASE_URL is Vite's
              // configured `base` and already carries a trailing slash.
              src={`${import.meta.env.BASE_URL}tradenxt-logo.png`}
              alt="TradeNXT"
              width={132}
              height={30}
            />
          </a>
          <span className="portal-badge">Price Discovery Portal</span>
        </div>

        <div className="header-actions">
          {/* -- Header search: appears once scrolled -- */}
          <div
            className={`header-search ${scrolled ? 'available' : ''} ${
              searchOpen || query ? 'expanded' : ''
            }`}
            ref={searchWrapRef}
          >
            <button
              type="button"
              className="header-search-toggle"
              aria-label="Search catalogue"
              onClick={() => setSearchOpen(true)}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
                strokeLinejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.2-3.2" />
              </svg>
            </button>
            <input
              ref={searchInputRef}
              type="search"
              className="header-search-input"
              placeholder="Search products"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              aria-label="Search catalogue"
            />
          </div>

          {/* -- Enquiry button -- */}
          <button
            type="button"
            className={`btn btn-primary enquiry-btn ${bump ? 'pulse' : ''} ${
              firstGlow ? 'first-glow' : ''
            }`}
            onClick={onOpenEnquiry}
          >
            Enquiry
            {skuCount > 0 && (
              <span className={`enquiry-count ${bump ? 'bump' : ''}`}>{skuCount}</span>
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
