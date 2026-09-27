import { useEffect, useRef, useState } from 'react'
import type { Product } from '../types'
import { useCart } from '../cart/CartContext'
import { StockBadge } from './StockBadge'
import { QuantityStepper } from './QuantityStepper'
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

  // Get the last part of hierarchical category for the tag
  const categoryTag = product.category.split(' > ').pop() || product.category

  // Truncate description
  const shortDesc = product.shortDescription.length > 80 
    ? product.shortDescription.slice(0, 80) + '...' 
    : product.shortDescription

  return (
    <article
      ref={ref}
      className={`card reveal ${visible ? 'is-visible' : ''}`}
      style={style}
    >
      {/* Stock badge - top left */}
      <div className="card-stock-badge">
        <StockBadge status={product.stock} />
      </div>

      {/* Image area */}
      <div className="card-media">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="card-media-img"
            loading="lazy"
          />
        ) : (
          <div className="card-media-placeholder">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
              <line x1="12" y1="22.08" x2="12" y2="12"/>
            </svg>
            <span>No image</span>
          </div>
        )}
      </div>

      <div className="card-body">
        {/* Brand */}
        <span className="card-brand">{product.brand}</span>
        
        {/* Product name with UOM */}
        <h3 className="card-name">
          {product.name} <span className="card-uom">1 {product.uom}</span>
        </h3>
        
        {/* Description with see more */}
        <p className="card-desc">
          {shortDesc} <button type="button" className="see-more">see more</button>
        </p>

        {/* Category tag */}
        <div className="card-category-tag">{categoryTag}</div>
      </div>

      {/* Footer with Add button */}
      <div className="card-foot">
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
            className={`card-add-btn ${justAdded ? 'added' : ''}`}
            onClick={handleAdd}
            aria-label={`Add ${product.name} to enquiry`}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"/>
              <circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <span className="add-label">Add to Enquiry</span>
            <span className="add-check">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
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
