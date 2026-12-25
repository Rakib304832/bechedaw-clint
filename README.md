# Bechedaw.com — Client

The Next.js (App Router) frontend for **Bechedaw.com**, a verified community marketplace for buying and selling pre-owned goods in Bangladesh. This client talks to the real Express/MongoDB API at `http://localhost:5000` (all endpoints under `/api/v1`).

## Overview

Bechedaw replaces informal, unverified social media buy-and-sell groups with a structured, secure, and trusted platform. This repository contains the **Next.js frontend**; authentication, RBAC, data, payments, search/aggregations, and Gemini AI are implemented by the backend service.

### Core features
- Public marketplace: home, browse listings (search/filter/sort/pagination), listing details, categories
- Real JWT login/register (BetterAuth + JWT RBAC) and server-verified role sessions
- Role-based dashboards: Buyer, Seller, Admin (orders, reviews, listings, moderation, analytics)
- Real API mutations: place order, wishlist, seller application, create/delete listing, reviews, user ban, listing/seller moderation
- AI shopping assistant on listing details via `POST /api/v1/ai/ask` (Gemini via backend env vars)
- Responsive UI with 3D/motion accents (Framer Motion + Lucide icons)
- Support pages: contact, terms, privacy, and a custom 404

## Tech stack & npm packages

- **Runtime:** Next.js `16.5.3`, React `19.3.1`, React DOM `19.3.1`, TypeScript `^5`
- **Styling:** Tailwind CSS `4.3.3`, `@tailwindcss/turbopack` `4.3.3`, `@tailwindcss/typography`/PostCSS plugins via Next
- **UI:** `lucide-react` `^1.94.0`, `framer-motion` `^15.0.3`
- **Dev tooling:** `eslint` `^10`, `eslint-config-next` `16.5.3`, `babel-plugin-react-compiler` `1.0.0`, `@types/node`, `@types/react`, `@types/react-dom`

## Getting started

1. Start the backend API on port `5000` (`D:\Bechedaw\bechedaw-server`, `npm run dev`). The API health check is `http://localhost:5000/health`, and OpenAPI docs are at `http://localhost:5000/api/v1/docs` and `/api/v1/openapi.json`.
2. Create `.env.local` in this repo (gitignored) with:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

`NEXT_PUBLIC_API_URL` is the **base origin**; the client appends `/api/v1/...` automatically. A template is committed as `.env.example`. Never commit `.env*` files containing secrets.

3. Install and run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Scripts
- `npm run dev` — start dev server
- `npm run build` — production build (does not require the backend to be running at build time)
- `npm run start` — start production server
- `npm run lint` — run ESLint

## Test credentials (demo accounts)

For evaluation, use the seeded demo **buyer** and **seller** accounts (credentials are shared separately with the evaluator; admin credentials are not published in the client UI/repo).

| Role | Access | Notes |
| --- | --- | --- |
| Buyer | Demo buyer account | `role: user` |
| Seller | Demo seller account | `role: seller`, `sellerStatus: approved` |
| Admin | Private | Admin access is restricted and credentials are not exposed publicly |

Sign in at `/login`. You can also create a new account at `/register` with `intent: "buy"` or `intent: "sell"`; seller registrations start with `sellerStatus: "pending"` until an admin approves them. Admin registration is disabled by the API. The login screen includes one-click sign-in for buyer and seller demo accounts only.

## API integration

- Base URL: `process.env.NEXT_PUBLIC_API_URL` (default `http://localhost:5000`).
- Response envelope: `{ success, message, data }`; errors throw `ApiError` with the API message.
- Auth: JWT returned by `/api/v1/auth/login` and `/api/v1/auth/register`, sent as `Authorization: Bearer <token>`. Roles are always re-verified against `GET /api/v1/auth/me` before entering protected dashboards.
- UI role mapping: backend `user` → `buyer`, approved `seller` → `seller`, `admin` → `admin`. A `seller` with `sellerStatus !== "approved"` is treated as a buyer until approved, mirroring backend `requireApprovedSeller`.
- Data layer:
  - `src/lib/api.ts` — `apiFetch`, `ApiError`, `queryString`, Bearer token storage
  - `src/lib/auth.ts` — `login`, `register`, `fetchMe`, `ensureVerifiedSession`, `getSession`, `clearSession`
  - `src/lib/adapters.ts` — raw API payloads → UI view models (`Listing`, `Order`, `Review`, etc.)
  - `src/lib/api-loaders.ts` — typed loaders for `/listings`, `/categories`, `/orders/*`, `/reviews/*`, `/users`, `/seller-applications`, `/analytics/*`, `/ai/ask`
  - `src/lib/use-api-resource.ts` — client-side fetching with abort handling and reload
  - `src/lib/format.ts` — BDT currency, dates, placeholder imagery

All data-driven pages fetch client-side so `next build` succeeds without a live backend.

## Route map

### Public (`src/app/(public)/`)
| Route | Description |
| --- | --- |
| `/` | Home / marketplace hero, live categories and featured listings |
| `/categories` | Categories explorer with live listing counts |
| `/listings` | Browse, search, filter, sort, paginate |
| `/listings/[id]` | Listing details, wishlist, order placement, chat, AI assistant |
| `/about` | About Bechedaw |
| `/contact` | Contact & support |
| `/login` | Email + password sign-in (demo account quick-fill) |
| `/register` | Buyer/seller registration |
| `/become-seller` | Seller application with live status |
| `/forgot-password` | Password reset placeholder |

### Buyer dashboard
| Route | Description |
| --- | --- |
| `/buyer/dashboard` | Guarded canonical buyer overview |
| `/dashboard/user` | Overview, stats, recent orders, recommendations |
| `/dashboard/user/orders` | Order history with filters |
| `/dashboard/user/reviews` | Reviews given + write a review for delivered orders |

### Seller dashboard
| Route | Description |
| --- | --- |
| `/seller/dashboard` | Guarded canonical seller overview |
| `/dashboard/seller` | Overview, earnings, views, rating |
| `/dashboard/seller/listings` | Listing manager (create/view/delete) |
| `/dashboard/seller/listings/create` | Create listing form |

### Admin dashboard (`src/app/dashboard/admin/`)
| Route | Description |
| --- | --- |
| `/dashboard/admin` | Aggregated analytics overview |
| `/dashboard/admin/users` | User management (ban/unban) |
| `/dashboard/admin/sellers` | Seller applications moderation |
| `/dashboard/admin/listings` | Pending listing moderation queue |
| `/admin` | Alias that redirects into the guarded admin area |

Dashboard role guards (`src/components/dashboard/role-gate.tsx`) are client-side UX checks backed by the server-verified `/auth/me` role; real authorization is enforced on every protected API route by the backend.

## Known backend issue

`POST /api/v1/ai/ask` currently returns HTTP 500 because the backend requests the retired Gemini model `gemini-1.5-flash`. The client displays the API error message; updating the model in the backend (`src/modules/ai/ai.controller.ts`) restores live AI answers.

## Deployment notes

- Set `NEXT_PUBLIC_API_URL` to the public HTTPS origin of the deployed backend (no trailing slash).
- Backend CORS must allow the deployed frontend origin.
- Do not put API secrets or Gemini/payment keys in the client; those remain in backend environment variables.
