import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { CartLine } from '../types'

// "Cart · browser localStorage only" — no server, no session, no price.
const STORAGE_KEY = 'tradenxt.cart.v1'

interface CartContextValue {
  lines: CartLine[]
  /** total number of distinct SKUs in the cart */
  skuCount: number
  /** total units across all lines */
  unitCount: number
  qtyFor: (itemCode: string) => number
  add: (itemCode: string, qty: number) => void
  setQty: (itemCode: string, qty: number) => void
  remove: (itemCode: string) => void
  removeMany: (itemCodes: string[]) => void
  clear: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function readInitial(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartLine[]
    if (!Array.isArray(parsed)) return []
    // Keep any well-formed line. We deliberately do NOT filter against the
    // static fallback catalogue here: the real catalogue is fetched from the
    // server at runtime, so filtering against the 3-item static list would
    // silently drop every real SKU (PRD####) on reload — leaving the cart
    // and quotation empty while the header still counted them. The drawer
    // resolves each line against the live catalogue and skips any SKU it
    // can't find, so an unknown code is handled at render time, not dropped
    // from state here.
    return parsed
      .filter(
        (l) =>
          l &&
          typeof l.itemCode === 'string' &&
          l.itemCode.length > 0 &&
          Number.isFinite(l.qty) &&
          l.qty > 0,
      )
      .map((l) => ({ itemCode: l.itemCode, qty: Math.floor(l.qty) }))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(readInitial)

  // Persist on every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      // ignore quota / private-mode errors
    }
  }, [lines])

  // Keep multiple tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(readInitial())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setQty = useCallback((itemCode: string, qty: number) => {
    setLines((prev) => {
      const next = qty <= 0 ? prev.filter((l) => l.itemCode !== itemCode) : [...prev]
      if (qty <= 0) return next
      const idx = next.findIndex((l) => l.itemCode === itemCode)
      if (idx === -1) next.push({ itemCode, qty: Math.floor(qty) })
      else next[idx] = { ...next[idx], qty: Math.floor(qty) }
      return next
    })
  }, [])

  const add = useCallback((itemCode: string, qty: number) => {
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.itemCode === itemCode)
      if (idx === -1) return [...prev, { itemCode, qty: Math.floor(qty) }]
      const next = [...prev]
      next[idx] = { ...next[idx], qty: next[idx].qty + Math.floor(qty) }
      return next
    })
  }, [])

  const remove = useCallback((itemCode: string) => {
    setLines((prev) => prev.filter((l) => l.itemCode !== itemCode))
  }, [])

  const removeMany = useCallback((itemCodes: string[]) => {
    const codeSet = new Set(itemCodes)
    setLines((prev) => prev.filter((l) => !codeSet.has(l.itemCode)))
  }, [])

  const clear = useCallback(() => setLines([]), [])

  const qtyFor = useCallback(
    (itemCode: string) => lines.find((l) => l.itemCode === itemCode)?.qty ?? 0,
    [lines],
  )

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      skuCount: lines.length,
      unitCount: lines.reduce((sum, l) => sum + l.qty, 0),
      qtyFor,
      add,
      setQty,
      remove,
      removeMany,
      clear,
    }),
    [lines, qtyFor, add, setQty, remove, removeMany, clear],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within a CartProvider')
  return ctx
}
