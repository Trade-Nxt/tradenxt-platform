# TradeNXT™ Price Discovery Portal — Architecture & Delivery Plan

**Prepared for:** Leadership review
**Product:** Anonymous B2B price-discovery portal for TradeNXT
**Status:** Front-end (catalogue + cart + RFQ/OTP flow) built and running, wired to the `tradenxt-price-discovery` backend. Backend — RFQ intake, quote engine, release gate, admin review panel, proposal PDF, mail-retry queue, and email delivery — is implemented on MongoDB (Mongoose), with a credential-free stub mode for local dev. Remaining external dependency: `tradenxt-server`'s pricing/catalogue/customer endpoints (owned by that team).

---

## 1. Executive summary

The Price Discovery Portal is a single, self-contained request path. An **anonymous buyer** browses a catalogue that **never contains a price**, builds a cart in their own browser, verifies a work email, and receives a **quotation** — with a **decision gate** in the middle that decides whether the quote goes out **automatically** or **waits for a human**.

This design keeps pricing confidential (no prices are ever exposed in the public payload), captures qualified leads through email verification, and lets TradeNXT govern which quotes auto-release versus which need review — the same spend-governance philosophy as the core TradeNXT platform.

**What is done today:** the public-facing catalogue and cart — the buyer can browse, filter by category, build an enquiry (RFQ) list, and reach the "Continue to RFQ" handoff.

**What remains:** the RFQ intake (captcha + email OTP), the quote engine (zone resolution → price lines → release gate → persistence), the admin review panel, the Postgres data layer, the proposal PDF, and email delivery via **Zoho Mail** (replacing Amazon SES from the original design).

---

## 2. End-to-end architecture

The whole system is one request path:

```
PUBLIC · ANONYMOUS B2B BUYER
┌──────────────────┐  add qty  ┌──────────────────┐  get rates ┌───────────────────────┐
│ Static catalogue │──────────▶│ Cart             │──────────▶ │ RFQ form              │
│ no price in the  │           │ browser          │            │ captcha + work-email  │
│ payload          │           │ localStorage only│            │ OTP                   │
└──────────────────┘           └──────────────────┘            └───────────┬───────────┘
        ▲                                                                   │
        │ nightly catalogue rebuild            POST item_code[] + qty[] + pincode + verified contact
        │                                                                   ▼
        │                       ┌───────────────────────────────────────────────────────────┐
        │                       │ QUOTE ENGINE · ONE FUNCTION · YOUR CODE                    │
        │                       │  1·resolve zone  2·price lines  3·release gate  4·persist  │
        │                       │  pincode→zone_id  see rules     auto or hold    +lead row  │
        │                       └───────┬───────────────────────────────────────┬───────────┘
        │                               │ reads rates + rules              hold  │      pass
        │                               │ writes quote + lead                    ▼        │
┌───────┴────────────────────┐          │                          ┌────────────────────┐ │
│ TradeNXT Postgres          │◀─────────┘                          │ Admin Panel        │ │
│ product_master·rate_master │                                     │ review queue       │ │
│ zone·pricing_rule·quote    │                                     └────────────────────┘ │
│ quote_line·lead            │                                                             ▼
└────────────────────────────┘                                              ┌──────────────────────┐
                                                                            │ Proposal PDF         │
   legend: [new build]  [already exists in TradeNXT]                        │ templated·watermarked│
                                                                            └──────────┬───────────┘
                                                                                       ▼
                                                                            ┌──────────────────────┐   ┌─────────────────┐
                                                                            │ Zoho Mail            │──▶│ Enquirer inbox  │
                                                                            │ (transactional send) │   └─────────────────┘
                                                                            └──────────────────────┘
```

> **Change from the original design:** the delivery step uses **Zoho Mail** for transactional email instead of Amazon SES. Everything upstream is unchanged.

---

## 3. Component inventory

| # | Component | Build status | Owner layer | Notes |
|---|-----------|--------------|-------------|-------|
| 1 | Static catalogue (no price) | **Built** | Frontend | React SPA, prices never in payload |
| 2 | Cart (localStorage only) | **Built** | Frontend | No server, no session |
| 3 | Enquiry drawer / RFQ list | **Built (handoff stub)** | Frontend | "Continue to RFQ" currently a placeholder |
| 4 | RFQ form (captcha + email OTP) | **Built** | Frontend + Backend | Work-email verification gate, wired end-to-end |
| 5 | Quote engine (orchestrator) | **Built** | Backend | Customer → zone → price → gate → freeze/persist |
| 6 | Release gate (auto vs hold) | **Built** | Backend | Threshold rule; auto-deliver or queue for review |
| 7 | Admin panel (review queue) | **Built** | Backend (server-rendered) | JWT auth, approve/reject held quotes |
| 8 | Proposal PDF (templated, watermarked) | **Built** | Backend | pdf-lib direct-draw, per quote |
| 9 | Zoho Mail delivery (ZeptoMail/SMTP) | **Built** | Backend | Replaces Amazon SES; mail-retry queue (gap #3) |
| 10 | MongoDB data layer (Mongoose) | **Built** | price-discovery | rfqOtp, rfqQuote, lead + idempotency/mail-queue/rate-limit |
| 11 | Nightly catalogue rebuild | **Deferred** | Backend job | Owned upstream by tradenxt-server |

Legend from the diagram: **new build** = built for this portal; **already exists in TradeNXT** = reuse the core platform (Postgres, product/rate masters).

---

## 4. What is built today (current state)

The running application is a **Vite + React 18 + TypeScript** single-page app. It implements the **left half of the diagram** — the anonymous browse-and-build experience — with zero backend and zero pricing exposure.

### 4.1 Tech stack (as built)

- **Framework:** React 18.3 + TypeScript 5.5
- **Bundler / dev server:** Vite 5.4
- **State:** React Context (`CartProvider`) — no external state library
- **Persistence:** browser `localStorage` only (`tradenxt.cart.v1`)
- **Styling:** hand-written CSS with a design-token system (light theme, cyan→purple TradeNXT brand gradient, frosted-glass "island" surfaces)
- **Dependencies:** just `react` + `react-dom`. No network, no API client yet.

### 4.2 Source map

```
src/
├── App.tsx                     App shell; owns query + category filter state
├── main.tsx                    React entry point
├── types.ts                    Domain types — Product carries NO price (by design)
├── api/
│   └── client.ts               Backend client (startRfq/verifyRfq/fetchCatalogue),
│                               ApiClientError, RateLimitError.retryAfter, stub fallback
├── shared/
│   └── api-contracts.ts        Types shared with the backend contract (source of truth)
├── delivery/
│   └── DeliveryLocationContext.tsx  State + pincode capture, persisted to localStorage
├── data/
│   └── catalogue.ts            Static catalogue + category list (sample data)
├── cart/
│   └── CartContext.tsx         Cart state, localStorage persistence, cross-tab sync
├── pages/
│   ├── Catalogue.tsx           Main page: hero, sidebar, search, product grid
│   └── Catalogue.css
├── components/
│   ├── Header.tsx              Logo (left) + "Price Discovery Portal" badge + search + Enquiry
│   ├── CategorySidebar.tsx     Left vertical category nav with counts
│   ├── DeliveryLocation.tsx    State + pincode input above the grid (was PincodeExplorer)
│   ├── FilterBar.tsx           Full-width search island
│   ├── ProductCard.tsx         Product tile — "Price on quote", add-to-enquiry
│   ├── EnquiryDrawer.tsx       RFQ cart drawer → form → OTP → done, wired to /api
│   ├── QuantityStepper.tsx     MOQ / step-aware quantity control
│   ├── StockBadge.tsx          Stock status pill
│   ├── SkeletonCard.tsx        Loading placeholder
│   └── CategoryIcon.tsx        Line-art per-category icons
├── hooks/
│   └── useReveal.ts            IntersectionObserver scroll-reveal
└── styles/
    └── global.css              Design tokens, layout, buttons, island utilities
```

### 4.3 Key design decisions honored in code

- **No price in the payload.** `Product` in `types.ts` has no price field. The card shows "Price on quote." Pricing is deliberately deferred to the quote engine (pincode → zone → rate) *after* an RFQ is submitted. This is enforced at the type level.
- **Cart is browser-only.** `CartContext.tsx` stores lines in `localStorage`, syncs across tabs via the `storage` event, and drops any SKU that no longer exists in the catalogue. No server session exists yet.
- **MOQ / step discipline.** The cart respects each product's minimum order quantity and increment, matching how B2B ordering actually works.
- **RFQ handoff is a clear stub.** `EnquiryDrawer.tsx`'s "Continue to RFQ" button currently shows a placeholder alert stating the RFQ form (captcha + work-email OTP) is the next step. This is the seam where the backend attaches.

### 4.4 UX / brand state

- Light theme with layered whites for depth; content sits on frosted-glass "islands" that lift off a soft canvas.
- TradeNXT logo on the header left, "Price Discovery Portal" in a highlighted pill.
- Categories in a left vertical sidebar with live counts.
- Scroll performance tuned: rAF-throttled scroll listeners, GPU-composited frosted layers, no `background-attachment: fixed` jank.

---

## 5. What still needs to be built

### 5.1 RFQ form — captcha + work-email OTP (Frontend + Backend)

The gate that turns an anonymous cart into a qualified lead.

- Collect delivery **pincode** and **work email**.
- **Captcha** to stop bots (e.g. hCaptcha / Cloudflare Turnstile).
- **Work-email OTP:** send a one-time code to the email, verify it before accepting the RFQ. This proves the enquirer is reachable and filters out throwaway addresses.
- On success, POST the payload to the quote engine:
  `{ item_code[], qty[], pincode, verified_contact }`
- **No price is ever sent from the browser** — the browser only sends what to quote, never a number.

### 5.2 Quote engine — one function, four steps (Backend, core new build)

A single server function, invoked by the RFQ POST:

1. **Resolve zone** — map `pincode → zone_id` (delivery zone lookup).
2. **Price lines** — for each `item_code` + `qty`, read `rate_master` + `pricing_rule` to compute a line price (quantity breaks, zone surcharges, etc.).
3. **Release gate** — apply business rules to decide **auto-release** vs **hold for human**. Examples: order value over a threshold → hold; unrecognized email domain → hold; margin below floor → hold.
4. **Persist** — write the `quote` + `quote_line` rows and a `lead` row.

- **Pass path:** generate the proposal PDF and send it via Zoho Mail.
- **Hold path:** route the quote to the Admin Panel review queue; nothing is emailed until a human approves.

### 5.3 Admin panel — review queue (Internal app)

- Lists all quotes in **hold** status.
- Reviewer can adjust line prices, approve, or reject.
- On approve → triggers the same PDF + Zoho Mail delivery path as an auto-released quote.

### 5.4 Postgres data layer

Reuse TradeNXT's existing Postgres. Tables:

| Table | Exists / new | Purpose |
|-------|--------------|---------|
| `product_master` | exists in TradeNXT | Source of catalogue SKUs |
| `rate_master` | exists in TradeNXT | Base rates per SKU |
| `zone` | new/partial | Pincode → delivery zone |
| `pricing_rule` | new | Quantity breaks, zone surcharges, margin floors |
| `quote` | new | One row per RFQ quote |
| `quote_line` | new | Priced lines per quote |
| `lead` | new | Captured enquirer contact + status |

### 5.5 Proposal PDF (Backend)

- Templated, **watermarked** PDF generated per quote.
- Includes line items, quantities, resolved prices, validity window, TradeNXT branding.

### 5.6 Zoho Mail delivery (Backend) — *replaces Amazon SES*

- Send the proposal PDF to the verified enquirer inbox as a transactional email.
- **Integration options with Zoho:**
  - **Zoho ZeptoMail** (Zoho's dedicated transactional email service) — recommended for automated proposal delivery; API + SMTP, good deliverability, per-email pricing.
  - **Zoho Mail SMTP** (`smtp.zoho.com`, port 465 SSL / 587 TLS) — simplest if volume is low and you're sending from an existing Zoho mailbox.
- Store SMTP/API credentials as server-side secrets (never in the frontend).
- Log every send against the `quote` / `lead` row for audit (matching TradeNXT's audit-trail expectations).

> **Migration note (SES → Zoho):** the delivery step is isolated behind the "send proposal" action in the quote engine. Swapping SES for Zoho is a single-adapter change — the engine calls a `sendProposal(to, pdf)` function; only that function's implementation changes.

### 5.7 Nightly catalogue rebuild (Backend job)

- Scheduled job regenerates the static, priceless catalogue from `product_master`.
- Keeps the public catalogue fresh without exposing live pricing.

---

## 6. Data flow (request lifecycle)

1. Buyer browses the **static catalogue** (no prices) and adds SKUs to a **localStorage cart**.
2. Buyer opens the enquiry drawer and clicks **Continue to RFQ**.
3. **RFQ form** collects pincode + work email, runs captcha, and verifies email via OTP.
4. Browser POSTs `item_code[] + qty[] + pincode + verified_contact` to the **quote engine**.
5. Engine **resolves zone → prices lines → runs the release gate → persists** the quote + lead.
6. **Auto-release:** generate **PDF** → send via **Zoho Mail** → enquirer inbox.
7. **Hold:** quote lands in the **Admin Panel**; on approval it follows the same PDF → Zoho Mail path.

---

## 7. Security & governance

- **Price confidentiality:** prices exist only server-side; the public payload and browser never carry a number.
- **Bot / abuse control:** captcha + work-email OTP on the RFQ.
- **Human-in-the-loop:** the release gate + admin review prevent risky quotes from auto-sending.
- **Auditability:** every quote, lead, and email send is persisted (aligns with TradeNXT's SOC-ready, immutable-audit posture).
- **Secrets:** Zoho credentials and DB access live in the backend only.

---

## 8. Delivery roadmap (suggested phasing)

| Phase | Scope | Outcome |
|-------|-------|---------|
| **0 — Done** | Catalogue + cart + enquiry UI | Buyers can browse and build an RFQ list |
| **1** | RFQ form: captcha + work-email OTP | Qualified, verified leads captured |
| **2** | Quote engine steps 1–2 (zone + pricing) + Postgres tables | Prices computed server-side |
| **3** | Release gate + persistence + Admin panel | Auto vs hold decisioning + human review |
| **4** | Proposal PDF + **Zoho Mail** delivery | Quotes reach the enquirer's inbox |
| **5** | Nightly catalogue rebuild + hardening | Fully automated, audit-ready |

---

## 9. One-line status for the boss

> The public storefront is live and deliberately priceless — buyers browse and build an enquiry today. The remaining work is the server-side quote engine (zone → price → auto/hold gate → persist), an admin review queue, a watermarked proposal PDF, and email delivery through **Zoho Mail** instead of Amazon SES. It's a clean, phased build on top of the existing TradeNXT Postgres.
