// Domain types for the anonymous B2B catalogue.
// NOTE: By design, products carry NO price. Pricing is resolved later by the
// quote engine (pincode -> zone -> rate) after an RFQ is submitted.

export type StockStatus = 'in_stock' | 'made_to_order' | 'low_stock'

export interface Spec {
  label: string
  value: string
}

export interface Product {
  /** Stable SKU used as item_code[] in the RFQ payload */
  itemCode: string
  name: string
  brand: string
  category: string
  shortDescription: string
  /** Unit of measure, e.g. "pc", "box", "roll", "m" */
  uom: string
  /** Minimum order quantity enforced in the cart */
  moq: number
  /** Quantity increment/step for ordering */
  step: number
  leadTimeDays: number
  stock: StockStatus
  specs: Spec[]
  /** Placeholder image accent color (no external assets needed) */
  accent: string
  /** Product image URL (null if no image available) */
  imageUrl: string | null
}

export interface CartLine {
  itemCode: string
  qty: number
}
