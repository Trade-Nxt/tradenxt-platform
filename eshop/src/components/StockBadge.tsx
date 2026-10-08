import type { StockStatus } from '../types'

const MAP: Record<StockStatus, { cls: string; label: string }> = {
  in_stock: { cls: 'pill-ok', label: 'In stock' },
  low_stock: { cls: 'pill-warn', label: 'Low stock' },
  made_to_order: { cls: 'pill-mute', label: 'Made to order' },
}

export function StockBadge({ status }: { status: StockStatus }) {
  const { cls, label } = MAP[status]
  return <span className={`pill ${cls}`}>{label}</span>
}
