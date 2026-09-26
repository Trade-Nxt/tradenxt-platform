import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import { useCart } from '../cart/CartContext'
import { PRODUCTS as STATIC_PRODUCTS } from '../data/catalogue'
import type { Product } from '../types'
import { QuantityStepper } from './QuantityStepper'
import { CategoryIcon } from './CategoryIcon'
import {
  startRfq,
  verifyRfq,
  newIdempotencyKey,
  ApiClientError,
} from '../api/client'
import type { RfqStartRequest, IndianState } from '../shared/api-contracts'
import { INDIAN_STATES_AND_UTS, ErrorCodes } from '../shared/api-contracts'
import { useDeliveryLocation } from '../delivery/DeliveryLocationContext'
import './EnquiryDrawer.css'

interface EnquiryDrawerProps {
  open: boolean
  onClose: () => void
  /** Live catalogue from the fetched /catalogue endpoint. Falls back to
   *  the static catalogue when omitted so this component keeps working
   *  during backend outages or before the parent starts passing it. */
  products?: Product[]
}

export function EnquiryDrawer({ open, onClose, products }: EnquiryDrawerProps) {
  const { lines, setQty, remove, clear, skuCount, unitCount } = useCart()

  // Fix #11: dynamic product lookup. Falls back to static so nothing
  // breaks until the parent starts passing the fetched catalogue in.
  const productMap = useMemo(
    () => new Map((products ?? STATIC_PRODUCTS).map((p) => [p.itemCode, p])),
    [products]
  )

  const [rfqOpen, setRfqOpen] = useState(false)

  // Mount/unmount with exit transition preserved (unchanged from Arin).
  const [mounted, setMounted] = useState(open)
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    if (open) {
      setMounted(true)
      const raf = requestAnimationFrame(() => setEntered(true))
      return () => cancelAnimationFrame(raf)
    }
    setEntered(false)
    const t = setTimeout(() => setMounted(false), 360)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!mounted) return null

  return (
    <>
      <div
        className={`drawer-overlay ${entered ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={`drawer ${entered ? 'open' : ''}`}
        role="dialog"
        aria-label="Enquiry list"
        aria-modal="true"
      >
        <div className="drawer-head">
          <h2 className="drawer-title">
            Your enquiry {skuCount > 0 && <span>· {skuCount} items</span>}
          </h2>
          <button className="drawer-close" onClick={onClose} aria-label="Close enquiry">
            ×
          </button>
        </div>

        <div className="drawer-body">
          {lines.length === 0 ? (
            <div className="drawer-empty">
              <div className="drawer-empty-mark">
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 6h16l-1.4 10.5a2 2 0 0 1-2 1.7H7.4a2 2 0 0 1-2-1.7z" />
                  <path d="M9 10v3M15 10v3" />
                </svg>
              </div>
              <h3>No items yet</h3>
              <p>Add products to build a request for quotation.</p>
            </div>
          ) : (
            <>
              {lines.map((line, i) => {
                const p = productMap.get(line.itemCode)
                if (!p) return null
                return (
                  <div
                    className="line"
                    key={line.itemCode}
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <div className="line-mark">
                      <CategoryIcon category={p.category} />
                    </div>
                    <div className="line-main">
                      <p className="line-name" title={p.name}>
                        {p.name}
                      </p>
                      <span className="line-code mono">{p.itemCode}</span>
                      <div className="line-row">
                        <QuantityStepper
                          value={line.qty}
                          min={p.moq}
                          step={p.step}
                          uom={p.uom}
                          onChange={(next) => setQty(p.itemCode, next)}
                        />
                        <button
                          className="line-remove"
                          onClick={() => remove(p.itemCode)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}

              <div className="drawer-note">
                <span aria-hidden="true">ℹ</span>
                <span>
                  Prices aren't shown in the catalogue. Submit this list as an{' '}
                  <strong>RFQ</strong> and we'll return a quotation based on your
                  delivery pincode and quantities — usually within one business day.
                </span>
              </div>
            </>
          )}
        </div>

        {lines.length > 0 && (
          <div className="drawer-foot">
            <div className="drawer-summary">
              <span>Total units</span>
              <strong className="mono">{unitCount}</strong>
            </div>
            <button
              className="btn btn-primary btn-block"
              onClick={() => setRfqOpen(true)}
            >
              Continue to RFQ →
            </button>
            <button className="btn btn-ghost btn-block drawer-clear" onClick={clear}>
              Clear enquiry
            </button>
          </div>
        )}
      </aside>

      <RfqModal
        open={rfqOpen}
        onClose={() => setRfqOpen(false)}
        skuCount={skuCount}
        unitCount={unitCount}
      />
    </>
  )
}

// ─── RFQ modal ────────────────────────────────────────────────
// Centered popup: form → OTP → done. Fully wired to the price-discovery API.

// Vite env var — set VITE_TURNSTILE_SITE_KEY in .env for real captcha.
// When absent, we run in stub mode (auto-provides a stub token) so local
// dev works without Cloudflare creds. Backend mirrors this: with no
// TURNSTILE_SECRET, backend accepts any token.
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as
  | string
  | undefined
const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js'

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string
          callback: (token: string) => void
          'error-callback'?: () => void
          'expired-callback'?: () => void
        }
      ) => string
      reset: (id?: string) => void
      remove: (id: string) => void
    }
  }
}

function loadTurnstileScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.turnstile) return Promise.resolve()
  const existing = document.querySelector<HTMLScriptElement>(
    `script[src="${TURNSTILE_SCRIPT_URL}"]`
  )
  if (existing) {
    return new Promise((res) =>
      existing.addEventListener('load', () => res(), { once: true })
    )
  }
  return new Promise((res, rej) => {
    const s = document.createElement('script')
    s.src = TURNSTILE_SCRIPT_URL
    s.async = true
    s.defer = true
    s.onload = () => res()
    s.onerror = () => rej(new Error('Failed to load Turnstile'))
    document.head.appendChild(s)
  })
}

interface RfqModalProps {
  open: boolean
  onClose: () => void
  skuCount: number
  unitCount: number
}

type Step = 'form' | 'otp' | 'done'

interface DoneResult {
  status: 'sent' | 'held'
  quoteRef: string
  message: string
  reviewEtaHours?: number
}

const INDUSTRIES = [
  'Manufacturing',
  'Healthcare',
  'Hospitality',
  'Corporate',
  'Retail',
  'Education',
  'Construction',
  'Logistics',
  'Other',
] as const

const EMPTY_OTP: string[] = ['', '', '', '', '', '']

function RfqModal({ open, onClose, skuCount, unitCount }: RfqModalProps) {
  const { lines, clear } = useCart()
  // Pre-fill delivery state + pincode from the delivery-location capture when
  // available. Read via refs so seeding uses the latest values without
  // re-triggering the reset effect (which is keyed on `open`).
  const { state: locState, pincode: locPincode } = useDeliveryLocation()
  const locStateRef = useRef(locState)
  locStateRef.current = locState
  const locPincodeRef = useRef(locPincode)
  locPincodeRef.current = locPincode

  const [mounted, setMounted] = useState(open)
  const [entered, setEntered] = useState(false)

  // Flow
  const [step, setStep] = useState<Step>('form')

  // Fix #1: all form fields controlled
  const [companyName, setCompanyName] = useState('')
  const [email, setEmail] = useState('')
  const [mobile, setMobile] = useState('')
  const [industry, setIndustry] = useState('')
  const [deliveryState, setDeliveryState] = useState('')
  const [pincode, setPincode] = useState('')

  // Fix #2: consent checkbox
  const [consent, setConsent] = useState(false)

  // Fix #3: real captcha token from Turnstile widget
  const [captchaToken, setCaptchaToken] = useState('')
  const turnstileContainerRef = useRef<HTMLDivElement>(null)
  const turnstileWidgetIdRef = useRef<string | null>(null)

  // OTP
  const [otp, setOtp] = useState<string[]>(EMPTY_OTP)

  // Server state
  const [rfqId, setRfqId] = useState('')
  const [emailMasked, setEmailMasked] = useState('')
  const [result, setResult] = useState<DoneResult | null>(null)

  // Fix #6, #7: loading + error UI state
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Inline error shown directly under the email field (Item 2).
  const [emailError, setEmailError] = useState<string | null>(null)
  // Seconds remaining on a 429 rate-limit lockout; 0 = not limited (Item 3).
  const [retryAfter, setRetryAfter] = useState(0)

  // Fix #4: idempotency key. Kept alive across submit-fail-retry (so a
  // retry after a network glitch replays the same request), regenerated
  // once we advance to OTP so a follow-up resend gets a fresh key.
  const idempotencyKeyRef = useRef<string>(newIdempotencyKey())

  // Reset everything on open + play entry transition.
  useEffect(() => {
    if (open) {
      setStep('form')
      setCompanyName('')
      setEmail('')
      setMobile('')
      setIndustry('')
      setDeliveryState(
        (INDIAN_STATES_AND_UTS as readonly string[]).includes(locStateRef.current)
          ? locStateRef.current
          : '',
      )
      setPincode(/^\d{6}$/.test(locPincodeRef.current) ? locPincodeRef.current : '')
      setConsent(false)
      setCaptchaToken('')
      setOtp(EMPTY_OTP)
      setRfqId('')
      setEmailMasked('')
      setResult(null)
      setSubmitting(false)
      setError(null)
      setEmailError(null)
      setRetryAfter(0)
      idempotencyKeyRef.current = newIdempotencyKey()

      setMounted(true)
      const raf = requestAnimationFrame(() => setEntered(true))
      return () => cancelAnimationFrame(raf)
    }
    setEntered(false)
    const t = setTimeout(() => setMounted(false), 260)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  // Mount Turnstile widget when on the form step. Remounts on Edit-details
  // return so the widget's single-use lifecycle stays clean.
  useEffect(() => {
    if (!open || step !== 'form') return

    // Stub mode: backend also accepts anything when TURNSTILE_SECRET is
    // unset, so we auto-fill a stub token here to keep the button enabled.
    if (!TURNSTILE_SITE_KEY) {
      setCaptchaToken('stub-token')
      return
    }

    let cancelled = false
    loadTurnstileScript()
      .then(() => {
        if (cancelled || !turnstileContainerRef.current || !window.turnstile) {
          return
        }
        // Clear any stale widget DOM from a previous mount.
        turnstileContainerRef.current.innerHTML = ''
        turnstileWidgetIdRef.current = window.turnstile.render(
          turnstileContainerRef.current,
          {
            sitekey: TURNSTILE_SITE_KEY,
            callback: (token: string) => setCaptchaToken(token),
            'error-callback': () => setCaptchaToken(''),
            'expired-callback': () => setCaptchaToken(''),
          }
        )
      })
      .catch(() => {
        setError("Couldn't load captcha. Please refresh and try again.")
      })

    return () => {
      cancelled = true
      if (turnstileWidgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current)
        } catch {
          // widget already gone
        }
        turnstileWidgetIdRef.current = null
      }
    }
  }, [open, step])

  // Tick the rate-limit countdown down to zero (Item 3). One interval that
  // stops itself at 0; re-armed whenever retryAfter is set to a positive value.
  useEffect(() => {
    if (retryAfter <= 0) return
    const id = setInterval(() => {
      setRetryAfter((s) => (s <= 1 ? 0 : s - 1))
    }, 1000)
    return () => clearInterval(id)
  }, [retryAfter])

  // Build the RfqStartRequest from current form state.
  function buildStartBody(): RfqStartRequest {
    return {
      lines: lines.map((l) => ({ itemCode: l.itemCode, qty: l.qty })),
      contact: { companyName, email, mobile, industry },
      deliveryState: deliveryState as IndianState,
      deliveryPincode: pincode,
      captchaToken,
      // The backend contract declares consent as literal `true`. It's a
      // useState(false) boolean here, and the `if (!consent) return` guard
      // in handleFormSubmit runs before this is ever built — but TS can't
      // carry that guard into this separately-defined closure. Asserting
      // `true` satisfies the contract; runtime is already gated (and the
      // server rejects anything but true regardless).
      consent: consent as true,
      idempotencyKey: idempotencyKeyRef.current,
    }
  }

  function resetCaptcha() {
    if (!TURNSTILE_SITE_KEY) {
      // stub mode — keep the placeholder token so the button stays enabled
      setCaptchaToken('stub-token')
      return
    }
    setCaptchaToken('')
    if (window.turnstile && turnstileWidgetIdRef.current) {
      window.turnstile.reset(turnstileWidgetIdRef.current)
    }
  }

  // Fix #5: real API call
  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault()
    if (submitting || retryAfter > 0) return
    setError(null)
    setEmailError(null)

    if (lines.length === 0) {
      setError('Your enquiry is empty.')
      return
    }
    if (!(INDIAN_STATES_AND_UTS as readonly string[]).includes(deliveryState)) {
      setError('Please select your delivery state.')
      return
    }
    // Fix #10: 6-digit pincode validation
    if (!/^\d{6}$/.test(pincode)) {
      setError('Delivery pincode must be 6 digits.')
      return
    }
    if (!consent) {
      setError('Please agree to be contacted about your enquiry.')
      return
    }
    if (!captchaToken) {
      setError('Please complete the captcha.')
      return
    }

    setSubmitting(true)
    try {
      const res = await startRfq(buildStartBody())
      setRfqId(res.rfqId)
      setEmailMasked(res.emailMasked)
      setStep('otp')
      // Fresh key for the next fresh submit path (resend uses its own).
      idempotencyKeyRef.current = newIdempotencyKey()
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (
          err.code === ErrorCodes.WORK_EMAIL_REQUIRED ||
          err.code === ErrorCodes.INVALID_EMAIL
        ) {
          // Item 2: surface email problems inline, under the field.
          setEmailError(err.message)
        } else if (
          err.code === ErrorCodes.RATE_LIMIT_EXCEEDED ||
          err.code === ErrorCodes.RATE_LIMITED
        ) {
          // Item 3: start the lockout countdown; submit disables until it ends.
          setRetryAfter(err.retryAfter && err.retryAfter > 0 ? err.retryAfter : 60)
          setError(err.message)
        } else {
          setError(err.message)
        }
      } else {
        setError('Network error. Please try again.')
      }
      // Turnstile tokens are single-use — reset so user can retry.
      resetCaptcha()
    } finally {
      setSubmitting(false)
    }
  }

  async function handleVerifySubmit(e: FormEvent) {
    e.preventDefault()
    if (submitting) return
    const code = otp.join('')
    if (code.length !== 6) return
    setError(null)
    setSubmitting(true)
    try {
      const res = await verifyRfq({ rfqId, code })
      // Fix #8: held/sent branching
      if (res.status === 'sent') {
        setResult({
          status: 'sent',
          quoteRef: res.quoteRef,
          message: res.message,
        })
      } else {
        setResult({
          status: 'held',
          quoteRef: res.quoteRef,
          message: res.message,
          reviewEtaHours: res.reviewEtaHours,
        })
      }
      // The enquiry has been submitted and quoted — empty the cart so a
      // later visit doesn't show a stale count in the header badge while
      // the drawer and quotation reflect nothing. Clearing here (on the
      // confirmed 'sent'/'held' response) keeps localStorage, badge, drawer
      // and PDF in agreement.
      clear()
      setStep('done')
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.code === 'TOO_MANY_ATTEMPTS') {
          setError('Too many attempts. Please start over.')
        } else if (err.code === 'OTP_EXPIRED') {
          setError('This code has expired — use Resend to get a new one.')
        } else if (err.code === 'INVALID_CODE') {
          setError("That code didn't match. Try again.")
          setOtp(EMPTY_OTP)
          document.getElementById('otp-0')?.focus()
        } else {
          setError(err.message)
        }
      } else {
        setError('Network error. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  // Fix #9: real resend — new idempotency key, calls startRfq again
  async function handleResend() {
    if (submitting) return
    setError(null)
    idempotencyKeyRef.current = newIdempotencyKey()
    setSubmitting(true)
    try {
      const res = await startRfq(buildStartBody())
      setRfqId(res.rfqId)
      setEmailMasked(res.emailMasked)
      setOtp(EMPTY_OTP)
      document.getElementById('otp-0')?.focus()
      idempotencyKeyRef.current = newIdempotencyKey()
    } catch (err) {
      if (err instanceof ApiClientError) setError(err.message)
      else setError('Network error. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (!mounted) return null

  return (
    <div
      className={`rfq-overlay ${entered ? 'open' : ''}`}
      onClick={onClose}
      aria-hidden="true"
    >
      <div
        className={`rfq-modal ${entered ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Request for quotation"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="rfq-close" onClick={onClose} aria-label="Close">
          ×
        </button>

        {step === 'form' && (
          <>
            <div className="rfq-head">
              <span className="eyebrow">Request for quotation</span>
              <h2>Get your quote</h2>
              <p>
                {skuCount} {skuCount === 1 ? 'item' : 'items'} · {unitCount} units.
                Verify a work email and we'll price it to your delivery zone.
              </p>
            </div>

            <form className="rfq-form" onSubmit={handleFormSubmit} noValidate>
              <label className="rfq-field">
                <span>Company name</span>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Industries Pvt Ltd"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  disabled={submitting}
                />
              </label>

              <div className="rfq-grid">
                <label className="rfq-field">
                  <span>Company email</span>
                  <input
                    type="email"
                    required
                    placeholder="procurement@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (emailError) setEmailError(null)
                    }}
                    disabled={submitting}
                    aria-invalid={emailError ? true : undefined}
                  />
                  {emailError && (
                    <span className="rfq-field-error" role="alert">
                      {emailError}
                    </span>
                  )}
                </label>
                <label className="rfq-field">
                  <span>Company mobile</span>
                  <input
                    type="tel"
                    required
                    inputMode="tel"
                    placeholder="+91 98765 43210"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    disabled={submitting}
                  />
                </label>
              </div>

              <div className="rfq-grid">
                <label className="rfq-field">
                  <span>Industry</span>
                  <select
                    required
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="" disabled>
                      Select industry
                    </option>
                    {INDUSTRIES.map((i) => (
                      <option key={i} value={i}>
                        {i}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="rfq-field">
                  <span>Delivery state</span>
                  <select
                    required
                    value={deliveryState}
                    onChange={(e) => setDeliveryState(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="" disabled>
                      Select state / UT
                    </option>
                    {INDIAN_STATES_AND_UTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="rfq-field">
                <span>Delivery pincode</span>
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  pattern="\d{6}"
                  minLength={6}
                  maxLength={6}
                  placeholder="e.g. 560001"
                  value={pincode}
                  onChange={(e) =>
                    setPincode(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  disabled={submitting}
                />
              </label>

              <label className="rfq-consent">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  disabled={submitting}
                />
                <span>
                  I agree to be contacted about this enquiry and understand my
                  details will be used to prepare a quotation.
                </span>
              </label>

              {/* Turnstile widget mounts here (empty in stub mode). */}
              <div className="rfq-captcha">
                <div ref={turnstileContainerRef} />
                {!TURNSTILE_SITE_KEY && (
                  <span className="rfq-captcha-stub">
                    Captcha stub mode — no site key configured
                  </span>
                )}
              </div>

              {error && (
                <div className="rfq-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={submitting || retryAfter > 0}
              >
                {retryAfter > 0
                  ? `Too many attempts — retry in ${retryAfter}s`
                  : submitting
                    ? 'Sending code…'
                    : 'Send verification code →'}
              </button>
              <p className="rfq-fineprint">
                No prices are shown here — pricing is resolved after you submit,
                based on quantity and delivery zone.
              </p>
            </form>
          </>
        )}

        {step === 'otp' && (
          <>
            <div className="rfq-head">
              <span className="eyebrow">Verify your email</span>
              <h2>Enter the code</h2>
              <p>
                We sent a 6-digit code to <strong>{emailMasked || email}</strong>.
                Enter it below to confirm your request.
              </p>
            </div>

            <form className="rfq-form" onSubmit={handleVerifySubmit} noValidate>
              <div className="rfq-otp" role="group" aria-label="One-time passcode">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    id={`otp-${i}`}
                    className="rfq-otp-box"
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    autoFocus={i === 0}
                    value={digit}
                    aria-label={`Digit ${i + 1}`}
                    disabled={submitting}
                    onChange={(e) => {
                      const v = e.target.value.replace(/\D/g, '').slice(-1)
                      setOtp((prev) => {
                        const next = [...prev]
                        next[i] = v
                        return next
                      })
                      if (v && i < 5) {
                        document.getElementById(`otp-${i + 1}`)?.focus()
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !otp[i] && i > 0) {
                        document.getElementById(`otp-${i - 1}`)?.focus()
                      }
                    }}
                    onPaste={(e) => {
                      const paste = e.clipboardData
                        .getData('text')
                        .replace(/\D/g, '')
                        .slice(0, 6)
                      if (!paste) return
                      e.preventDefault()
                      const next = paste.split('')
                      setOtp(EMPTY_OTP.map((_, k) => next[k] ?? ''))
                      document
                        .getElementById(`otp-${Math.min(paste.length, 5)}`)
                        ?.focus()
                    }}
                  />
                ))}
              </div>

              {error && (
                <div className="rfq-error" role="alert">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={submitting || otp.some((d) => d === '')}
              >
                {submitting ? 'Verifying…' : 'Verify & submit RFQ →'}
              </button>

              <div className="rfq-otp-foot">
                <button
                  type="button"
                  className="rfq-link"
                  disabled={submitting}
                  onClick={() => {
                    setError(null)
                    setStep('form')
                  }}
                >
                  ← Edit details
                </button>
                <button
                  type="button"
                  className="rfq-link"
                  onClick={handleResend}
                  disabled={submitting}
                >
                  {submitting ? 'Sending…' : 'Resend code'}
                </button>
              </div>
            </form>
          </>
        )}

        {step === 'done' && result && (
          <div className="rfq-done">
            <div className="rfq-done-mark" aria-hidden="true">
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m5 12 4.5 4.5L19 7" />
              </svg>
            </div>
            <h2>{result.status === 'sent' ? 'Quotation sent' : 'Under review'}</h2>
            <p>
              {result.status === 'sent' ? (
                <>
                  Reference <strong className="mono">{result.quoteRef}</strong>.
                  Your quotation has been emailed to{' '}
                  <strong>{emailMasked || email}</strong>.
                </>
              ) : (
                <>
                  Reference <strong className="mono">{result.quoteRef}</strong>.
                  We'll email your quotation within{' '}
                  <strong>{result.reviewEtaHours} hours</strong>.
                </>
              )}
            </p>
            <button className="btn btn-primary btn-block" onClick={onClose}>
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
