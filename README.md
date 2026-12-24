<div align="center">

# GreenBasket Client

**Next.js storefront for a role-aware grocery marketplace — browse, cart, Stripe/COD checkout, and manage orders.**

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Motion

</div>

## Live Links
- Live Client: https://b14-a10-greenbasket-client.vercel.app
- Live Server API: https://b14-a10-greenbasket-server.onrender.com
- Client Repo: https://github.com/Pollab-Das/B14-A10-greenbasket-client
- Server Repo: https://github.com/Pollab-Das/B14-A10-greenbasket-server

## Key Features
- Responsive storefront: Hero slider, categories, featured products, special offers, stores, testimonials, newsletter, motion UI.
- Shop & discovery: search/filter/sort, category/store/price/rating/offer/stock filters, pagination, product details.
- Auth & protected routes: email/password login/register, Google OAuth redirect, forgot password, role-aware dashboard access, reload-safe session restore.
- Cart & checkout: persistent cart/wishlist, coupon preview, split-by-store delivery summary, Stripe Checkout redirect, Cash on Delivery; SSLCommerz shown as under construction.
- Payment callbacks: `/success`, `/fail`, `/cancel` reconcile server order/transaction status (supports `group`/`session_id`) and refresh dashboard state.
- Dashboards: Admin (managers/transactions/stores/coupons), Manager (store/products/orders), Customer (overview/cart/checkout/orders/wishlist/profile), dynamic stats.
- AI grocery assistant: Gemini-backed chat drawer with loading/error/rate-limit states and grounded product suggestions.
- UX states: loading/skeletons, custom 404, error boundary, empty states, light/dark theme.

## NPM Packages
- `next`, `react`, `react-dom` — App Router UI framework.
- `typescript`, `@types/*` — type safety.
- `tailwindcss`, `@tailwindcss/postcss`, `postcss` — styling.
- `motion` — animations/transitions.
- `lucide-react` — icons.
- `eslint`, `eslint-config-next` — linting.

## Environment
Create `.env.local` (never commit `.env`):
```env
NEXT_PUBLIC_API_URL=https://b14-a10-greenbasket-server.onrender.com
# optional local/debug only:
# NEXT_PUBLIC_ENABLE_PAYMENT_SANDBOX=1
```

## Run Locally
```bash
npm install
npm run dev
npm run lint
npm run typecheck
npm run build
```

## Notes
- API base is normalized by `src/lib/api.ts` (accepts base URL with or without `/api`).
- Payment status shown in UI is sourced from reconciled server records.
- Private routes (`/products/[id]`, `/dashboard/[section]`) restore the session from `gb_token` and return to the requested page after login via `?next=`.
- Stripe Checkout is active; SSLCommerz is visibly marked "Under construction" until merchant credentials are configured. `/success`, `/fail`, and `/cancel` accept `group` (and `session_id` for Stripe) and reconcile server order/transaction state.
- Google sign-in creates a `customer` account by default; manager actions require an email/password manager account or an admin role change.

## Verification
Run all checks locally before submitting:
```bash
npm run typecheck
npm run lint
npm run build
```
`npm run verify` runs the three checks in sequence.
