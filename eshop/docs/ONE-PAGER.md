# TradeNXT™ Price Discovery Portal — One-Page Brief

*For the leadership review. Full detail in [`ARCHITECTURE.md`](./ARCHITECTURE.md).*

---

## The idea in one line

An anonymous buyer browses a catalogue that **never shows a price**, builds a cart, verifies a work email, and gets a quotation — with a **gate in the middle** that decides whether the quote goes out **automatically** or **waits for a human**.

## Why it matters

- **Pricing stays confidential** — no price ever leaves the server or reaches the browser.
- **Every enquiry is a qualified lead** — captured through work-email verification.
- **We stay in control** — a release gate + admin review stop risky quotes from auto-sending.
- **Built on what we already have** — reuses the TradeNXT Postgres and product/rate masters.

---

## Where we are

| | |
|---|---|
| ✅ **Live today** | Public storefront: browse, filter by category, build an enquiry (RFQ) list. Deliberately priceless. |
| 🔜 **Next** | RFQ intake (captcha + work-email OTP) → quote engine → admin review → PDF → **Zoho Mail** delivery. |

**Progress: ~1 of 6 phases complete** (the full buyer-facing storefront).

---

## The build, in six phases

| Phase | What ships | Result |
|:---:|---|---|
| **0** ✅ | Catalogue + cart + enquiry UI | Buyers browse & build RFQs |
| **1** | RFQ form: captcha + work-email OTP | Verified leads captured |
| **2** | Quote engine: zone + pricing + DB tables | Prices computed server-side |
| **3** | Release gate + admin review queue | Auto-vs-hold decisioning |
| **4** | Proposal PDF + **Zoho Mail** send | Quotes land in the inbox |
| **5** | Nightly rebuild + hardening | Fully automated, audit-ready |

---

## One decision to note

**Email delivery uses Zoho Mail, not Amazon SES.** It's the last step in the flow and isolated behind a single send function — swapping it in is a one-adapter change with no impact on the pricing logic. Recommended: **Zoho ZeptoMail** for transactional sends (or Zoho Mail SMTP for low volume).

---

## The flow at a glance

```
Browse (no price) ─▶ Cart (browser) ─▶ RFQ form (captcha + email OTP)
        │                                        │
        │                                        ▼
        │                      Quote engine: zone ▶ price ▶ GATE ▶ persist
        │                                        │
        │                             ┌──────────┴───────────┐
        │                          auto│                     │hold
        │                             ▼                      ▼
        │                    PDF ▶ Zoho Mail ▶ inbox    Admin review ─▶ (approve) ─▶ PDF ▶ Zoho Mail
        │
        └── nightly catalogue rebuild ◀── TradeNXT Postgres (products, rates, zones, quotes, leads)
```
