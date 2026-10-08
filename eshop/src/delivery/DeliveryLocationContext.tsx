import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { IndianState } from '../shared/api-contracts'

// Persist the buyer's delivery location (state + pincode) so it survives a
// reload and the RFQ form can pre-fill both fields. Leadership dropped the
// public price-explorer feature — exact prices only leave the server via the
// emailed PDF post-OTP — so this captures location only, no price bands.
const STORAGE_KEY = 'tradenxt.deliveryLocation.v1'

interface StoredLocation {
  state: string
  pincode: string
}

interface DeliveryLocationValue {
  /** Selected Indian state/UT (empty until chosen). */
  state: string
  /** 6-digit pincode (may be partial while typing). */
  pincode: string
  setState: (s: string) => void
  setPincode: (p: string) => void
  /** True when both a valid state and a 6-digit pincode are set. */
  complete: boolean
  clear: () => void
}

const Ctx = createContext<DeliveryLocationValue | null>(null)

function readStored(): StoredLocation {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { state: '', pincode: '' }
    const parsed = JSON.parse(raw) as Partial<StoredLocation>
    return {
      state: typeof parsed.state === 'string' ? parsed.state : '',
      pincode: typeof parsed.pincode === 'string' ? parsed.pincode : '',
    }
  } catch {
    return { state: '', pincode: '' }
  }
}

export function DeliveryLocationProvider({ children }: { children: ReactNode }) {
  const initial = readStored()
  const [state, setState] = useState<string>(initial.state)
  const [pincode, setPincode] = useState<string>(initial.pincode)

  // Persist on every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, pincode }))
    } catch {
      // ignore quota / private-mode errors
    }
  }, [state, pincode])

  const clear = useCallback(() => {
    setState('')
    setPincode('')
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }, [])

  const value = useMemo<DeliveryLocationValue>(
    () => ({
      state,
      pincode,
      setState,
      setPincode,
      complete: state.length > 0 && /^\d{6}$/.test(pincode),
      clear,
    }),
    [state, pincode, clear],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useDeliveryLocation(): DeliveryLocationValue {
  const ctx = useContext(Ctx)
  if (!ctx) {
    throw new Error('useDeliveryLocation must be used within a DeliveryLocationProvider')
  }
  return ctx
}

/** Re-export for consumers building a state dropdown. */
export type { IndianState }
