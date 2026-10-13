// ============================================================
// API client — TradeNXT Price Discovery Portal (frontend)
//
// Talks to the backend through the Vite `/api` proxy. When the backend
// is unreachable (nothing listening on the proxy target) OR when
// VITE_API_STUB=1, RFQ calls fall back to a built-in in-memory stub so
// the buyer flow — RFQ + OTP — works end-to-end with zero credentials.
// ============================================================

import type {
  ApiError,
  CatalogueResponse,
  ErrorCode,
  RateLimitError,
  RfqStartRequest,
  RfqStartResponse,
  RfqVerifyRequest,
  RfqVerifyResponse,
} from '../shared/api-contracts'
import { ErrorCodes } from '../shared/api-contracts'
import { PRODUCTS } from '../data/catalogue'
import type { Product } from '../types'

// API base. In production the platform build (build.mjs) injects VITE_API_BASE
// derived from SERVER_URL (→ `${SERVER_URL}/eshop-api`), so the browser calls
// the backend's absolute URL directly (CORS is enabled on the backend). When
// VITE_API_BASE is unset/empty — e.g. local dev or a bare `npm run build` —
// this falls back to the relative `/api`, which the Vite dev proxy rewrites to
// the backend's /eshop-api. A trailing slash is trimmed so path concatenation
// stays correct. Use `||` not `??`: Vite reads an unset OR empty value as '',
// and an empty base would drop the `/api` prefix (requests would hit
// `/catalogue` and 404 against the SPA). Any falsy value → the relative `/api`.
const API_BASE = (import.meta.env.VITE_API_BASE || '/api').replace(/\/+$/, '')

/** Force stub mode explicitly (e.g. demos). Otherwise we auto-detect. */
const FORCE_STUB = import.meta.env.VITE_API_STUB === '1'

/** Structured error thrown by every client call on non-2xx / failure. */
export class ApiClientError extends Error {
  code: ErrorCode | string
  /** Whole seconds until a rate-limited caller may retry (429 only). */
  retryAfter?: number
  constructor(code: ErrorCode | string, message: string, retryAfter?: number) {
    super(message)
    this.name = 'ApiClientError'
    this.code = code
    this.retryAfter = retryAfter
  }
}

/** Client-generated idempotency key. */
export function newIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `idem-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

// ─── Low-level fetch with stub fallback ───────────────────────

async function apiFetch<T>(
  path: string,
  init: RequestInit,
  stub: () => Promise<T>,
): Promise<T> {
  if (FORCE_STUB) return stub()

  let res: Response
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(init.headers ?? {}) },
    })
  } catch {
    // Backend unreachable → run the stub so local dev works offline.
    return stub()
  }

  // A real response came back. If it is not JSON, the backend is there but
  // unhealthy — an HTML error page, a proxy fault, a gateway timeout.
  // Falling back to the stub here would dress that failure up as success:
  // the buyer gets a stubbed rfqId and waits for an OTP that will never
  // arrive. Fail loudly, carrying enough detail to debug.
  const contentType = res.headers.get('content-type') ?? '(none)'
  if (!contentType.includes('application/json')) {
    throw new ApiClientError(
      ErrorCodes.INTERNAL,
      `Unexpected non-JSON response from ${path} (HTTP ${res.status}, content-type: ${contentType}).`,
    )
  }

  const body = (await res.json()) as unknown
  if (!res.ok) {
    // Error envelope from the backend: { error, message, details? }.
    const err = body as ApiError
    // A 429 carries a RateLimitError body with `retryAfter` (whole seconds),
    // mirrored by the Retry-After header. Prefer the body; fall back to the
    // header so the UI can still count down if the body ever lacks it.
    let retryAfter: number | undefined
    if (res.status === 429) {
      const rl = body as Partial<RateLimitError>
      const headerVal = Number(res.headers.get('retry-after'))
      retryAfter =
        typeof rl.retryAfter === 'number'
          ? rl.retryAfter
          : Number.isFinite(headerVal)
            ? headerVal
            : undefined
    }
    throw new ApiClientError(
      err?.error ?? ErrorCodes.INTERNAL,
      err?.message ?? 'Something went wrong. Please try again.',
      retryAfter,
    )
  }
  return body as T
}

// ─── Public API ───────────────────────────────────────────────

export function startRfq(req: RfqStartRequest): Promise<RfqStartResponse> {
  return apiFetch<RfqStartResponse>(
    '/rfq/start',
    {
      method: 'POST',
      body: JSON.stringify(req),
      // idempotencyKey is in the body — no custom header needed.
    },
    () => stubStartRfq(req),
  )
}

export function verifyRfq(req: RfqVerifyRequest): Promise<RfqVerifyResponse> {
  return apiFetch<RfqVerifyResponse>(
    '/rfq/verify',
    { method: 'POST', body: JSON.stringify(req) },
    () => stubVerifyRfq(req),
  )
}

export async function fetchCatalogue(): Promise<Product[]> {
  // Fetch the catalogue directly (no apiFetch), because we must distinguish
  // "real JSON" from "the Vite dev proxy served the SPA index.html because its
  // backend target was momentarily unreachable" (HTTP 200, text/html). On that
  // non-JSON case we RETRY a few times with backoff — the backend is usually
  // just still coming up — and only then fall back to the static list.
  const attempts = 4
  for (let i = 0; i < attempts; i += 1) {
    try {
      // Cache-bust so a stale proxy/browser response is never reused.
      const res = await fetch(`${API_BASE}/catalogue?t=${Date.now()}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
      })
      const ct = res.headers.get('content-type') ?? ''
      if (res.ok && ct.includes('application/json')) {
        const body = (await res.json()) as CatalogueResponse | Product[]
        const list = Array.isArray(body)
          ? body
          : Array.isArray(body?.products)
            ? body.products
            : []
        if (list.length) return list
      }
      // Non-JSON (proxy fallback HTML) or empty — wait and retry.
    } catch {
      // network error — retry
    }
    if (i < attempts - 1) await new Promise((r) => setTimeout(r, 400 * (i + 1)))
  }
  // eslint-disable-next-line no-console
  console.warn('[catalogue] backend unavailable after retries — using static fallback')
  return PRODUCTS
}

// ============================================================
// Stub implementation — mirrors the backend's stub mode.
// ============================================================

const STUB_LATENCY = 550
const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

// In-memory RFQ store for the stub OTP lifecycle.
interface StubRfq {
  rfqId: string
  email: string
  code: string
  expiresAt: number
  attempts: number
  lineCount: number
}
const stubRfqs = new Map<string, StubRfq>()

function maskEmail(email: string): string {
  const [user, domain] = email.split('@')
  if (!domain) return email
  const head = user.slice(0, 3)
  return `${head}${user.length > 3 ? '…' : ''}@${domain}`
}

async function stubStartRfq(req: RfqStartRequest): Promise<RfqStartResponse> {
  await delay(STUB_LATENCY)

  if (!req.consent) {
    throw new ApiClientError(ErrorCodes.CONSENT_REQUIRED, 'Consent is required to proceed.')
  }
  if (!/^\d{6}$/.test(req.deliveryPincode)) {
    throw new ApiClientError(ErrorCodes.INVALID_PAYLOAD, 'Delivery pincode must be 6 digits.')
  }
  if (!req.deliveryState) {
    throw new ApiClientError(ErrorCodes.INVALID_PAYLOAD, 'Delivery state is required.')
  }
  if (!req.captchaToken) {
    throw new ApiClientError(ErrorCodes.CAPTCHA_FAILED, 'Captcha verification failed.')
  }
  if (req.lines.length === 0) {
    throw new ApiClientError(ErrorCodes.INVALID_PAYLOAD, 'Your enquiry is empty.')
  }

  const rfqId = `rfq_${Math.random().toString(36).slice(2, 12)}`
  // Deterministic-ish stub code; logged so devs can "read the email".
  const code = String(Math.floor(100000 + Math.random() * 900000))
  stubRfqs.set(rfqId, {
    rfqId,
    email: req.contact.email,
    code,
    expiresAt: Date.now() + 5 * 60 * 1000,
    attempts: 0,
    lineCount: req.lines.length,
  })

  // eslint-disable-next-line no-console
  console.info(
    `%c[STUB] RFQ ${rfqId} → OTP code: ${code}`,
    'color:#3d8ee0;font-weight:600',
  )

  return {
    rfqId,
    emailMasked: maskEmail(req.contact.email),
    otpExpiresIn: 300,
  }
}

async function stubVerifyRfq(req: RfqVerifyRequest): Promise<RfqVerifyResponse> {
  await delay(STUB_LATENCY)

  const rfq = stubRfqs.get(req.rfqId)
  if (!rfq) {
    throw new ApiClientError(ErrorCodes.INVALID_CODE, 'This request could not be found.')
  }
  if (Date.now() > rfq.expiresAt) {
    throw new ApiClientError(ErrorCodes.OTP_EXPIRED, 'This code has expired.')
  }
  rfq.attempts += 1
  if (rfq.attempts > 5) {
    throw new ApiClientError(ErrorCodes.TOO_MANY_ATTEMPTS, 'Too many attempts.')
  }
  // In stub mode any 6-digit code is accepted so devs don't have to read the
  // console every time; the real backend checks the exact code.
  if (!/^\d{6}$/.test(req.code)) {
    throw new ApiClientError(ErrorCodes.INVALID_CODE, 'That code did not match.')
  }

  const quoteRef = `TXQ-2026-${String(Math.floor(10000 + Math.random() * 89999))}`
  stubRfqs.delete(req.rfqId)

  // Release gate stub: large baskets get held for review, small ones auto-send.
  const held = rfq.lineCount >= 6
  if (held) {
    return {
      status: 'held',
      quoteRef,
      message: 'Your quotation is being reviewed by our team.',
      reviewEtaHours: 4,
    }
  }
  return {
    status: 'sent',
    quoteRef,
    message: 'Your quotation has been emailed.',
  }
}
