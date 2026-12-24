# GreenBasket Client — Submission Checklist

Live client: https://b14-a10-greenbasket-client.vercel.app
Live API: https://b14-a10-greenbasket-server.onrender.com

## Routes
| Route | View |
| --- | --- |
| `/` | 3-slide hero, dynamic featured products, special offers, 4 Why Choose pillars, categories, how-it-works, stores, AI planner, testimonials, newsletter |
| `/shop` | Server-backed search, filters, sort (newest first default), pagination |
| `/products/[id]` | Auth-gated product details, gallery, reviews, related items, add to cart |
| `/login`, `/register` | Email/password auth, forgot password, Google OAuth, `?next=` return path |
| `/dashboard/[section]` | Role-scoped Admin, Store Manager, and Customer dashboards |
| `/success`, `/fail`, `/cancel` | Stripe/SSLCommerz callback reconciliation via `group` / `session_id` |
| `/auth/google`, `/api/auth/callback/google` | Google OAuth redirect bridge |
| `not-found.tsx`, `error.tsx` | Custom 404 and error boundary |

## Role Dashboards
- **Admin**: overview stats, store managers (approve/deny/active/role), transactions with status filter, stores & coupons, profile.
- **Store Manager**: overview, assigned store edit/delete (server-scoped), add/edit/delete products, manage incoming order statuses, profile.
- **Customer**: overview, cart quantity/remove, checkout delivery form + Stripe/COD, orders with cancel/reorder, wishlist, profile.

## Verification
- `npm run typecheck` (`tsc --noEmit`) — pass
- `npm run lint` (`eslint .`) — 0 errors (image warnings only)
- `npm run build` (`next build`) — pass, 13 routes generated
