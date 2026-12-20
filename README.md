<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-16.4-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.1-06B6D4?logo=tailwindcss&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![Motion](https://img.shields.io/badge/animation-motion-FF6B6B)
![Payments](https://img.shields.io/badge/pay-SSLCommerz%20%7C%20Stripe-635BFF?logo=stripe&logoColor=white)
![AI](https://img.shields.io/badge/AI-Gemini%20assistant-4285F4?logo=google&logoColor=white)
![Submission](https://img.shields.io/badge/submission-B14--A10-7C3AED)

# GreenBasket Client

**A polished Next.js storefront for a role-aware grocery marketplace — browse neighbourhood stores, fill a basket, pay your way, and manage every side of the business.**

Developer **Pollab Das** · **B14-A10** · Next.js App Router · React 19 · Tailwind CSS 4

</div>

---

## Quick links

| Resource | Link |
| :-- | :-- |
| Live Website URL | `https://YOUR-LIVE-CLIENT-URL.vercel.app` *(placeholder — update after client deploy)* |
| Live Server API URL | [https://b14-a10-greenbasket-server.onrender.com/](https://b14-a10-greenbasket-server.onrender.com/) |
| Client GitHub repository | [Pollab-Das/B14-A10-greenbasket-client](https://github.com/Pollab-Das/B14-A10-greenbasket-client) |
| Server GitHub repository | [Pollab-Das/B14-A10-greenbasket-server](https://github.com/Pollab-Das/B14-A10-greenbasket-server) |

---

## On this page

| Section | What you'll find |
| :-- | :-- |
| [Key features](#key-features) | Storefront, discovery, checkout, dashboards, AI and theming |
| [Tech stack](#tech-stack) | Frameworks, libraries and why they are here |
| [Folder structure](#folder-structure) | Where every part of the client lives |
| [Environment](#environment) | `.env.example` setup and the API base contract |
| [Run locally](#run-locally) | Install, develop, lint and verify commands |
| [Deployment](#deployment) | Production build, platform setup and callback notes |
| [Security](#security) | What stays on the server and what ships to the browser |

---

## Key features

### Storefront
- Responsive home page with hero, categories, featured products, offers, stores, "why choose us", testimonials and newsletter sections.
- Store-aware product cards with effective pricing, discount badges, ratings, stock state and wishlist controls.
- Product detail view with gallery thumbnails, quantity picker, delivery notes, accordions, reviews and related items.

### Search, filtering and discovery
- Text search across name, category, store, description and unit.
- Category/store/price filters, offer and in-stock toggles, rating floor and multiple sort modes.
- Server-backed pagination with result counts and facet data from the same catalogue response.

### Cart and checkout
- Persistent basket and wishlist for signed-in shoppers, with quantity clamping against live stock.
- Coupon preview, per-store delivery breakdown, address and delivery-slot selection.
- Split-order checkout driven by the API: one basket can become one order per store under a single payment group.

### Payments and result pages
- Cash on Delivery, SSLCommerz and Stripe selection in the checkout UI.
- Dedicated `/success`, `/fail` and `/cancel` routes that reconcile the payment group through the API.
- Order history, status tracking, cancellation with restock, and clear pending/paid/failed states.

### Light / Dark mode
- Theme toggle stored in the browser with hydration-safe rendering.
- Shared CSS variables for forest, cream, moss and accent palettes across every page.
- Reduced-motion-friendly transitions and responsive layouts from mobile to desktop.

### Gemini AI grocery assistant
- Chat drawer that asks for a shopping goal and returns grounded product suggestions.
- Product links are resolved from API-returned `productIds`, so answers lead to real catalogue items.
- Loading, empty, rate-limit, quota and fallback-source states are handled explicitly in the UI.

### Role-based dashboards
- **Admin:** marketplace overview, manager moderation, role assignment, transactions, stores and coupons.
- **Manager:** store profile editing, store controls, product CRUD, store-scoped orders and status updates.
- **Customer:** basket, wishlist, checkout, orders, profile and reorder actions.
- Shared dashboard shell with tabbed sections, deduplicated keys and role-aware navigation guards.

### Authentication and UX states
- Email/password login and registration with validation, inline feedback and toast errors.
- Forgot-password request flow and real Google OAuth redirect (no demo account chooser in production UI).
- Protected dashboard routes, skeletons, empty states, `404` and error boundaries.

---

## Tech stack

| Layer | Choice | Notes |
| :-- | :-- | :-- |
| Framework | Next.js 16 (App Router) | Server routes for OAuth callback, client components for interaction |
| UI library | React 19 | Hooks-driven state and transitions |
| Language | TypeScript 5 | Strict mode, `noEmit` typecheck script |
| Styling | Tailwind CSS 4 + PostCSS | Utility classes plus CSS-variable themes |
| Animation | `motion` | Page transitions, modals, drawers and micro-interactions |
| Icons | `lucide-react` | Consistent line-icon set |
| Fonts | `next/font/google` | Fraunces display + Manrope body, self-hosted at build |
| API client | `src/lib/api.ts` | One helper for token injection, JSON and error normalisation |
| Backend | GreenBasket Express API | Live deployment linked above; all data lives server-side |

---

## Folder structure

```text
B14-A10-greenbasket-client/
├── src/
│   ├── app/
│   │   ├── page.tsx                     # Public home / storefront
│   │   ├── shop/page.tsx                # Search, filters, sorting, pagination
│   │   ├── products/[id]/page.tsx       # Product detail route
│   │   ├── login/page.tsx               # Login screen
│   │   ├── register/page.tsx            # Registration screen
│   │   ├── dashboard/
│   │   │   ├── page.tsx                 # Dashboard entry / guard
│   │   │   └── [section]/page.tsx       # Admin / Manager / Customer sections
│   │   ├── success/page.tsx             # Payment success callback UI
│   │   ├── fail/page.tsx                # Payment failure callback UI
│   │   ├── cancel/page.tsx              # Payment cancellation callback UI
│   │   ├── auth/google/page.tsx         # OAuth token hand-off
│   │   ├── api/auth/callback/google/
│   │   │   └── route.ts                 # Server-side Google code exchange
│   │   ├── error.tsx                    # Route error boundary
│   │   ├── not-found.tsx                # 404 experience
│   │   ├── globals.css                  # Tailwind import + theme variables
│   │   ├── layout.tsx                   # Fonts, metadata, root shell
│   │   └── icon.svg                     # App icon
│   ├── components/
│   │   ├── GreenBasket.tsx              # Storefront, auth, cart, checkout, AI drawer
│   │   ├── Dashboard.tsx                # Role-based dashboards and controls
│   │   └── ui.tsx                       # Shared UI primitives
│   └── lib/
│       └── api.ts                       # API base normalisation + apiFetch
├── .env.example                         # Public configuration template
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

---

## Environment

Copy the template and keep real local files out of git:

```bash
cp .env.example .env.local     # Windows: copy .env.example .env.local
```

`.env.example` contains placeholders/live public configuration only:

```dotenv
# GreenBasket Frontend Environment (copy to client/.env.local)
# Recommended value: include /api. The client appends it if omitted and never duplicates it.
NEXT_PUBLIC_API_URL=https://b14-a10-greenbasket-server.onrender.com/api
```

| Variable | Required | Purpose |
| :-- | :--: | :-- |
| `NEXT_PUBLIC_API_URL` | ✅ | Recommended: `https://b14-a10-greenbasket-server.onrender.com/api`. Trailing slashes are stripped, `/api` is appended when omitted, and call paths already starting with `/api` never produce `/api/api`. |

The client deliberately has **no database URLs, JWT secrets, gateway credentials or Gemini keys**. Those belong only in the server environment. `.env`, `.env.local` and `*.log` are gitignored.

---

## Run locally

```bash
git clone https://github.com/Pollab-Das/B14-A10-greenbasket-client.git
cd B14-A10-greenbasket-client
npm install
cp .env.example .env.local
npm run dev                  # http://localhost:3000
```

By default the app talks to the live server API linked at the top. Set `NEXT_PUBLIC_API_URL` in `.env.local` if you want to point the frontend at a backend you are running yourself.

Quality checks:

```bash
npx tsc --noEmit              # zero TypeScript errors
npm run lint                  # ESLint
npm run build                 # production build
npm start                     # serve the production build on port 3000
```

> `next/font/google` downloads fonts at build time, so the build machine needs network access to Google Fonts.

---

## Deployment

1. Import the client repository into a Node-friendly host such as Vercel; use Next.js defaults with `npm install`, `npm run build` and `npm start`.
2. Set `NEXT_PUBLIC_API_URL` as a build-time/public environment variable. For this submission it should be `https://b14-a10-greenbasket-server.onrender.com/api`.
3. Redeploy after changing public environment variables — `NEXT_PUBLIC_*` values are inlined at build time.
4. Add the deployed client origin to the server's `CLIENT_URL` allowlist or browser requests will be blocked by CORS.
5. Configure SSLCommerz success/fail/cancel URLs to the deployed `/success`, `/fail` and `/cancel` routes; the client then posts the payment group back to the API with the Bearer token.
6. Register the Stripe webhook on the API host, not on this frontend; only the signed server webhook confirms Stripe payments.
7. Replace the Live Website URL placeholder in the table above with the final deployed URL after the client goes live.

---

## Security

- Only `NEXT_PUBLIC_API_URL` is exposed in the client bundle; all privileged credentials stay on the GreenBasket API.
- The JWT is kept in browser local storage under `gb_token` and attached as a Bearer header by `apiFetch()`.
- Server routes and role guards remain authoritative — the UI hides controls, but the API enforces access.
- Google OAuth code exchange happens in a Next.js route handler using the public browser client flow; no client secret is shipped here.
- Error toasts show server-provided messages without stack traces, tokens or credentials.

---

<div align="center">

Built for **GreenBasket** · Developer **Pollab Das** · **B14-A10**

</div>
