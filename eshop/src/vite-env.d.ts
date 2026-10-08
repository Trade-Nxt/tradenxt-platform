/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Cloudflare Turnstile site key. Empty in stub mode (captcha auto-passes). */
  readonly VITE_TURNSTILE_SITE_KEY?: string
  /** Force the API client into stub mode ("1") regardless of backend. */
  readonly VITE_API_STUB?: string
  /**
   * Backend API base URL. Defaults to the relative `/api` (same-domain
   * deploy). Set to the backend's absolute base (e.g. https://api.tradenxt.in/api)
   * for a separate-domain build — requires CORS on the backend.
   */
  readonly VITE_API_BASE?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
