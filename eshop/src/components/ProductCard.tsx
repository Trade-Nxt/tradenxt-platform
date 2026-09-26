import { useEffect, useRef, useState } from 'react'
import type { Product } from '../types'
import { useCart } from '../cart/CartContext'
import { StockBadge } from './StockBadge'
import { QuantityStepper } from './QuantityStepper'
import { CategoryIcon } from './CategoryIcon'
import { useReveal } from '../hooks/useReveal'
import './ProductCard.css'

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { qtyFor, add, setQty } = useCart()
  const qty = qtyFor(product.itemCode)
  const inCart = qty > 0

  // Staggered fade-up on scroll into view.
  const { ref, visible, style } = useReveal<HTMLElement>(Math.min(index * 50, 400))

  // Brief "added" morph before the stepper takes over.
  const [justAdded, setJustAdded] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const handleAdd = () => {
    setJustAdded(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      add(product.itemCode, product.moq)
      setJustAdded(false)
    }, 380)
  }

  const [primary, secondary, ...extra] = product.specs

  return (
    <article
      ref={ref}
      className={`card reveal ${visible ? 'is-visible' : ''}`}
      style={style}
    >
      <div className="card-media">
        <CategoryIcon category={product.category} className="card-media-icon" />
        <span className="card-media-badge">
          <StockBadge status={product.stock} />
        </span>
      </div>

      <div className="card-body">
        <span className="card-brand">{product.brand}</span>
        <h3 className="card-name">{product.name}</h3>
        <span className="card-code mono">{product.itemCode}</span>

        <ul className="card-specs">
          {[primary, secondary].filter(Boolean).map((s) => (
            <li key={s.label}>
              <span className="spec-k">{s.label}</span>
              <span className="spec-v">{s.value}</span>
            </li>
          ))}
          {extra.map((s) => (
            <li key={s.label} className="spec-extra">
              <span className="spec-k">{s.label}</span>
              <span className="spec-v">{s.value}</span>
            </li>
          ))}
        </ul>

        <div className="card-terms">
          <span>
            MOQ <strong>{product.moq}</strong> {product.uom}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Lead <strong>{product.leadTimeDays}d</strong>
          </span>
        </div>
      </div>

      <div className="card-foot">
        {/* No price by design — resolved after the RFQ, delivered by PDF. */}
        <div className="card-quote">
          <span className="card-quote-label">Price on quote</span>
          <span className="card-quote-sub">Added to enquiry</span>
        </div>

        {inCart ? (
          <QuantityStepper
            value={qty}
            min={product.moq}
            step={product.step}
            uom={product.uom}
            onChange={(next) => setQty(product.itemCode, next)}
          />
        ) : (
          <button
            type="button"
            className={`btn btn-primary btn-sm add-btn ${justAdded ? 'added' : ''}`}
            onClick={handleAdd}
            aria-label={`Add ${product.name} to enquiry`}
          >
            <span className="add-label">Add to enquiry</span>
            <span className="add-check" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"
                strokeLinejoin="round">
                <path d="m5 12 4.5 4.5L19 7" />
              </svg>
              Added
            </span>
          </button>
        )}
      </div>
    </article>
  )
}
