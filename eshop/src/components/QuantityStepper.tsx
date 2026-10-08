import './QuantityStepper.css'

interface Props {
  value: number
  min: number
  step: number
  uom: string
  onChange: (next: number) => void
}

// Enforces MOQ (min) and step increments — the qty[] side of the RFQ payload.
export function QuantityStepper({ value, min, step, uom, onChange }: Props) {
  const clamp = (n: number) => {
    if (n < min) return 0 // allow dropping to 0 to remove
    const stepped = Math.round((n - min) / step) * step + min
    return Math.max(min, stepped)
  }

  const dec = () => {
    const next = value - step
    onChange(next < min ? 0 : next)
  }
  const inc = () => onChange(value < min ? min : value + step)

  return (
    <div className="qty">
      <button
        type="button"
        className="qty-btn"
        onClick={dec}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <div className="qty-field">
        <input
          className="qty-input mono"
          inputMode="numeric"
          value={value}
          onChange={(e) => {
            const raw = parseInt(e.target.value.replace(/\D/g, ''), 10)
            onChange(Number.isNaN(raw) ? 0 : clamp(raw))
          }}
          aria-label="Quantity"
        />
        <span className="qty-uom">{uom}</span>
      </div>
      <button
        type="button"
        className="qty-btn"
        onClick={inc}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  )
}
