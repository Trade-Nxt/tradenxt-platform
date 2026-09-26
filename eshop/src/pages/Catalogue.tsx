import { useEffect, useMemo, useRef, useState } from 'react'
import type { Product } from '../types'
import { ProductCard } from '../components/ProductCard'
import { FilterBar } from '../components/FilterBar'
import { CategorySidebar } from '../components/CategorySidebar'
import { DeliveryLocation } from '../components/DeliveryLocation'
import { SkeletonCard } from '../components/SkeletonCard'
import './Catalogue.css'

interface Props {
  products: Product[]
  loading: boolean
  query: string
  onQuery: (q: string) => void
  category: string
  onSelectCategory: (c: string) => void
}

export function Catalogue({
  products,
  loading,
  query,
  onQuery,
  category,
  onSelectCategory,
}: Props) {
  // Per-category counts for the sidebar (based on the search query only, so the
  // numbers reflect what a click would actually surface).
  const counts = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matchesQuery = (p: Product) =>
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.itemCode.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    const map: Record<string, number> = {}
    for (const p of products) {
      if (matchesQuery(p)) map[p.category] = (map[p.category] ?? 0) + 1
    }
    return map
  }, [query, products])

  const totalForQuery = useMemo(
    () => Object.values(counts).reduce((a, b) => a + b, 0),
    [counts],
  )

  // Categories are DERIVED from the actual products (not a hardcoded list),
  // so the sidebar always reflects whatever catalogue loaded — the real
  // server categories when the backend is up, the static ones on fallback.
  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const p of products) if (p.category) set.add(p.category)
    return ['All', ...[...set].sort((a, b) => a.localeCompare(b))]
  }, [products])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      const inCat = category === 'All' || p.category === category
      if (!inCat) return false
      if (!q) return true
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.itemCode.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      )
    })
  }, [query, category, products])

  // Cross-fade the grid when filter/query changes: briefly drop opacity, then
  // swap content and fade back in. Keyed remount restarts card reveals.
  const [fading, setFading] = useState(false)
  const [gridKey, setGridKey] = useState(0)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setFading(true)
    const t = setTimeout(() => {
      setGridKey((k) => k + 1)
      setFading(false)
    }, 160)
    return () => clearTimeout(t)
  }, [query, category])

  return (
    <main id="top">
      <div className="container">
        <section className="hero island">
          <div className="eyebrow hero-eyebrow">AI-native B2B price discovery</div>
          <h1>
            Industrial parts and equipment,{' '}
            <span className="gradient-text">priced to your order.</span>
          </h1>
          <p>
            Browse the full range, build an enquiry, and get a tailored quotation. No account
            needed to look around — pricing depends on quantity and delivery zone.
          </p>
        </section>
      </div>

      <div className="container">
        <DeliveryLocation />
        <FilterBar query={query} onQuery={onQuery} />
      </div>

      <div className="container catalogue-layout">
        <CategorySidebar
          categories={categories}
          active={category}
          onSelect={onSelectCategory}
          counts={counts}
          total={totalForQuery}
        />

        <div className="catalogue-main">
          {loading ? (
            <div className="grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : results.length === 0 ? (
            <div className="empty-state">
              <div className="empty-mark">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
                  strokeLinejoin="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.2-3.2" />
                </svg>
              </div>
              <h3>No products match your search</h3>
              <p>Try a different term or clear the filters.</p>
            </div>
          ) : (
            <div className={`grid ${fading ? 'fading' : ''}`} key={gridKey}>
              {results.map((p, i) => (
                <ProductCard key={p.itemCode} product={p} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>

      <footer className="container footer">
        <span>© TradeNXT™ — Price Discovery Portal. Frontend demo, no prices in the payload.</span>
        <span>Cart stored locally in your browser.</span>
      </footer>
    </main>
  )
}
