# Bechedaw.com — Client

The client-side web app for **Bechedaw.com**, a verified community marketplace for buying and selling pre-owned goods in Bangladesh.

## Overview

Bechedaw replaces informal, unverified social media buy-and-sell groups with a structured, secure, and trusted platform. This repository contains the **Next.js (App Router)** frontend. All data is mock/demo data — no backend, secrets, or server-authoritative logic live here.

### Core features (UI)
- Public marketplace: home, browse listings (search/filter/sort), listing details, categories
- AI shopping assistant UI on listing details (Gemini-powered via backend proxy in production)
- Auth screens: login, register (buyer/seller), become-a-seller application
- Role-based dashboards: Buyer, Seller, Admin (orders, reviews, listings, moderation, analytics)
- Responsive, modern UI with 3D/motion accents (Framer Motion + Lucide icons)
- Support pages: contact, terms, privacy, and a custom 404

## Tech stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS
- Framer Motion, Lucide icons

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Scripts
- `npm run dev` — start dev server
- `npm run build` — production build
- `npm run start` — start production server
- `npm run lint` — run ESLint

## Route map

### Public (`src/app/(public)/`)
| Route | Description |
| --- | --- |
| `/` | Home / marketplace hero |
| `/categories` | Categories explorer |
| `/listings` | Browse, search, filter, sort |
| `/listings/[id]` | Listing details + AI assistant demo |
| `/about` | About Bechedaw |
| `/contact` | Contact & support |
| `/login` | Single login for everyone (email + password + Google). Role is detected, never selected |
| `/register` | Buyer/seller registration only (name, email, password, role selector, Google). No admin registration |
| `/become-seller` | Seller application |
| `/forgot-password` | Demo reset placeholder |

### Buyer dashboard
| Route | Description |
| --- | --- |
| `/buyer/dashboard` | Canonical buyer overview (guarded) |
| `/dashboard/user` | Legacy alias for overview, stats, recent orders, recommendations |
| `/dashboard/user/orders` | Order history with filters |
| `/dashboard/user/reviews` | Reviews given + write-review demo |

### Seller dashboard
| Route | Description |
| --- | --- |
| `/seller/dashboard` | Canonical seller overview (guarded) |
| `/dashboard/seller` | Legacy alias for overview, earnings, views, tips |
| `/dashboard/seller/listings` | Listing manager |
| `/dashboard/seller/listings/create` | Create listing form |

### Admin dashboard (`src/app/dashboard/admin/`)
| Route | Description |
| --- | --- |
| `/dashboard/admin` | Analytics overview |
| `/dashboard/admin/users` | User management |
| `/dashboard/admin/sellers` | Seller applications moderation |
| `/dashboard/admin/listings` | Listing moderation |
| `/admin` | Alias that redirects into the guarded admin area |

> The admin area has no public entry point or role card. It is reachable only
> after signing in with the demo admin credentials on `/login`. Non-admin
> sessions are redirected to `/login` by a client-side demo guard.

### Legal / system
| Route | Description |
| --- | --- |
| `/terms` | Terms of Service (demo summary) |
| `/privacy` | Privacy Policy (demo summary) |
| `not-found` | Custom 404 page |

## Project structure (key paths)
- `src/app/(public)/` — public pages
- `src/app/dashboard/` — buyer/seller/admin dashboards
- `src/components/ui/` — navbar, footer, listing card
- `src/components/3d/` — hero and tilt-card accents
- `src/components/dashboard/` — dashboard shell and shared UI helpers
- `src/lib/` — types and mock data

## Implementation status
All 15 planned parts are implemented:
1. Categories explorer
2. About us
3. Contact & support
4. Login
5. Register
6. Become a seller
7. Dashboard shell + role pages
8. Buyer overview
9. My orders
10. My reviews
11. Seller overview
12. Seller listings + create
13. Admin analytics
14. Admin management (users, sellers, listings)
15. Final integration (404, legal pages, link/route polish)

## Authentication (demo only)

There is no backend in this repo, so auth is explicitly mocked in
`src/lib/mock-auth.ts`. Sessions are stored in `sessionStorage`; roles and
credentials are resolved in the browser. **This is not real security** — anyone
can edit browser storage. When the backend is ready:

1. Delete `src/lib/mock-auth.ts`, `src/lib/use-demo-session.ts`, and the demo
   account UI in the login/register forms.
2. Verify identity **and role on the server**; never trust a client-side role.
3. Protect `/dashboard/admin/*` with a server-checked session/middleware.
4. Replace the Google demo button with real OAuth.

| Role | Demo email | Demo password |
| --- | --- | --- |
| Admin | `admin@bechedaw.demo` | `demo1234` |
| Buyer | `buyer@bechedaw.demo` | `demo1234` |
| Seller | `seller@bechedaw.demo` | `demo1234` |

Admin cannot be registered and cannot use Google sign-in. Buyers/sellers can
register locally and sign in with Google (mock).

## Notes
- This is the **client-only** repo. API/auth/payments/AI are handled by the backend service.
- Do not commit secrets. Use `.env.local` for public client config (e.g. `NEXT_PUBLIC_API_BASE_URL`).
- Dashboard moderation actions are demo-only and reset on refresh.
