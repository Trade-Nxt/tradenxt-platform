import { useState } from 'react'
import { CategoryIcon } from './CategoryIcon'
import './CategorySidebar.css'

interface Props {
  categories: readonly string[]
  active: string
  onSelect: (c: string) => void
  counts: Record<string, number>
  total: number
}

export function CategorySidebar({ categories, active, onSelect, counts, total }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Mobile toggle */}
      <button
        type="button"
        className="cat-toggle"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        Categories
        <span className="cat-toggle-active">{active === 'All' ? 'All' : active}</span>
      </button>

      <aside className={`cat-sidebar ${open ? 'open' : ''}`} aria-label="Categories">
        <div className="cat-sidebar-head">Categories</div>
        <nav className="cat-list">
          {categories.map((c) => {
            const isActive = c === active
            const count = c === 'All' ? total : counts[c] ?? 0
            return (
              <button
                key={c}
                type="button"
                className={`cat-item ${isActive ? 'active' : ''}`}
                aria-current={isActive}
                onClick={() => {
                  onSelect(c)
                  setOpen(false)
                }}
              >
                <span className="cat-icon" aria-hidden="true">
                  {c === 'All' ? (
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
                      stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"
                      strokeLinejoin="round">
                      <rect x="4" y="4" width="7" height="7" rx="1.4" />
                      <rect x="13" y="4" width="7" height="7" rx="1.4" />
                      <rect x="4" y="13" width="7" height="7" rx="1.4" />
                      <rect x="13" y="13" width="7" height="7" rx="1.4" />
                    </svg>
                  ) : (
                    <CategoryIcon category={c} />
                  )}
                </span>
                <span className="cat-label">{c === 'All' ? 'All products' : c}</span>
                <span className="cat-count">{count}</span>
              </button>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
