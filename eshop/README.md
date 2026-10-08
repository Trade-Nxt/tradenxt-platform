# TradeNXT™ Price Discovery Portal

Anonymous B2B price-discovery portal for TradeNXT. Buyers browse a catalogue that **never contains a price**, build a cart in their browser, and submit a request for quotation (RFQ). Pricing is resolved server-side and delivered as a quotation — with a gate that decides auto-release vs. human review.

## Documentation

- **[docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md)** — full architecture, what's built, what remains, data flow, security, and the phased roadmap.
- **[docs/ONE-PAGER.md](./docs/ONE-PAGER.md)** — slide-ready one-page brief for leadership.

## Status

The public storefront (catalogue + cart + enquiry UI with RFQ → OTP flow) is **built and running**, and it's wired to the **`tradenxt-price-discovery` backend** — RFQ intake, OTP verification, the quote engine, the admin review panel, the proposal PDF, the mail-retry queue, and email delivery (via **Zoho Mail / ZeptoMail**) are all implemented (MongoDB via Mongoose, with a credential-free stub mode for local dev). The frontend talks to it through the Vite `/api` proxy. See the architecture doc for details.

## Tech stack

- React 18 + TypeScript
- Vite 5 (dev server + build)
- React Context for cart state, `localStorage` for persistence (no backend yet)
- Hand-written CSS with a design-token system (light theme, TradeNXT brand gradient)

## Getting started

```bash
npm install      # install dependencies
npm run dev      # start the Vite dev server
npm run build    # type-check + production build
npm run preview  # preview the production build
```

## Project layout

```
src/
├── App.tsx                       App shell + shared filter state
├── api/client.ts                 Backend client (RFQ/OTP/catalogue) + stub fallback
├── data/catalogue.ts             Static, priceless catalogue (sample data)
├── cart/CartContext.tsx          Browser-only cart (localStorage + cross-tab sync)
├── delivery/                     DeliveryLocationContext — state + pincode (persisted)
├── shared/api-contracts.ts       Types shared with the backend contract
├── pages/Catalogue.tsx           Catalogue page (hero, sidebar, grid)
├── components/                   Header, CategorySidebar, ProductCard, EnquiryDrawer,
│                                 DeliveryLocation, ...
├── hooks/useReveal.ts            Scroll-reveal via IntersectionObserver
├── styles/global.css             Design tokens, layout, island utilities
└── types.ts                      Domain types — Product carries NO price (by design)
```

## Key design principle

**No price in the payload.** The `Product` type has no price field; the catalogue and browser never carry a number. Pricing is resolved server-side (pincode → zone → rate) after an RFQ is submitted and the work email is OTP-verified, and delivered only as the emailed PDF. This is enforced at the type level.
