# Bechedaw.com — Community Buy & Sell Marketplace (Client)

**Project name:** Bechedaw.com — Community Buy & Sell Marketplace for Pre-Owned Goods

**Purpose:** A full-stack, role-based community marketplace for buying and selling pre-owned goods in Bangladesh. It replaces fragmented, unverified social-media buy-and-sell groups with a centralised, searchable marketplace featuring verified sellers, moderated listings, secure online payments, buyer reviews, admin analytics, and a Gemini-powered AI shopping assistant.

**Live URL:** http://localhost:3000 (local production/dev) · *Deployment URL: set this to the deployed frontend origin after publishing (for example `https://bechedaw-client.vercel.app`).*

**Backend API:** `NEXT_PUBLIC_API_URL` (default `http://localhost:5000`), serving all `/api/v1/*` endpoints from the companion `bechedaw-server` repository.

---

## Key features

- **Public marketplace:** home page with hero, live featured listings, popular categories, how-it-works, testimonials, CTA, and Framer Motion animations; browse listings with backend-driven search, filters (category, price, condition, location, featured), sorting, and pagination; listing details with seller info and image gallery.
- **Authentication & RBAC:** real JWT login/registration against the backend; password rules (min 6 chars, upper + lower), Buy/Sell registration intent, persistent sessions across reloads, server-verified `/auth/me` role refresh, and guarded buyer/seller/admin dashboards.
- **Buyer dashboard:** overview metrics, order history & details, "Mark as Delivered" after shipping, reviews for delivered orders, wishlist, notifications, profile settings, Become a Seller application, payment history, and SSLCommerz/Stripe checkout.
- **Seller dashboard:** approved-seller-only access, listing CRUD, sales & purchases, shipping actions, business profile, earnings charts, and payment history.
- **Admin dashboard:** MongoDB-aggregation analytics with monthly listing/order trends, user details + promote-to-seller + ban/unban, seller application review + suspend + listings/sales drill-down, listing approve/reject/feature/remove/sort, category CRUD with image & isActive and attached-listing delete guard, order filters + refund handling, transaction ledger with buyer/seller, review moderation, and payment history.
- **Payments:** SSLCommerz hosted checkout with server-side IPN/`val_id` verification, plus Stripe.js card confirmation when a publishable key is configured. Every transaction is stored on the backend with unique transaction ID and verified status; duplicate/paid orders are blocked.
- **AI shopping assistant (mandatory):** Bechedaw Assistant on listing details, powered by Google Gemini through `POST /api/v1/ai/ask`. Answers are grounded in real backend catalog context; errors display gracefully.
- **UX:** responsive navbar (mobile hamburger), footer with X logo and UI-only newsletter, skeleton loaders, empty states, toast notifications, confirmation dialogs, custom 404 and unauthorized pages.

---

## Test credentials (demo accounts)

Seeded by the backend (`npm run seed:demo` in `bechedaw-server`). All three demo passwords use `DEMO_ADMIN_PASSWORD` (default `Demo123` in local demo setup).

| Role | Email | Password | Access |
| --- | --- | --- | --- |
| Admin | `admin@bechedaw.demo` | `Demo123` | `/dashboard/admin` — full moderation & analytics |
| User (Buyer) | `buyer@bechedaw.demo` | `Demo123` | `/dashboard/user` — browse, buy, review |
| Seller (Approved) | `seller@bechedaw.demo` | `Demo123` | `/dashboard/seller` — listings & sales |

Demo sign-in buttons on `/login` are **server-brokered** through `/api/demo`: the Next.js route calls the backend login with server-side environment variables (`DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD = Demo123`) and never ships admin credentials in the browser bundle. Buttons appear only when the configured password matches the backend seed. You can also register a new Buyer or Seller account at `/register`; seller accounts start as `sellerStatus: "pending"` until an admin approves them. Admin self-registration is disabled by the API.

---

## npm packages used

| Package | Version | Purpose |
| --- | --- | --- |
| `next` | `16.5.3` | App Router framework |
| `react` / `react-dom` | `19.3.1` | UI runtime |
| `typescript` | `^5` | Type safety |
| `tailwindcss` / `@tailwindcss/turbopack` | `4.3.3` | Styling |
| `framer-motion` | `^15.0.3` | Animations |
| `lucide-react` | `^1.94.0` | Icon set |
| `@stripe/stripe-js` | `^8.x` | Stripe.js card confirmation (optional gateway) |
| `eslint` / `eslint-config-next` | `^10` / `16.5.3` | Linting |
| `babel-plugin-react-compiler` | `1.0.0` | React compiler |
| `@types/node`, `@types/react`, `@types/react-dom` | dev types | TypeScript definitions |

See `package.json` / `package-lock.json` for exact resolved versions.

---

## Getting started

1. Start the backend API (`bechedaw-server`, `npm run dev` on port `5000`) with MongoDB running. Health check: `http://localhost:5000/health`; OpenAPI docs: `http://localhost:5000/api/v1/docs`.
2. Create `.env.local` in this repo (gitignored):

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
# Server-only demo handoff (must match backend DEMO_ADMIN_EMAIL / DEMO_ADMIN_PASSWORD)
DEMO_ADMIN_EMAIL=admin@bechedaw.demo
DEMO_ADMIN_PASSWORD=Demo123
```

A safe template is committed as `.env.example`. **Never commit `.env.local` or any secrets.**

3. Install and run:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### Scripts

- `npm run dev` — development server
- `npm run build` — production build (works without the backend running)
- `npm run start` — production server
- `npm run lint` — ESLint

---

## Environment variables

| Variable | Scope | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Client (public) | Base origin of the Express API, no trailing slash |
| `DEMO_ADMIN_EMAIL` | Server route only | Demo admin email used by `/api/demo` |
| `DEMO_ADMIN_PASSWORD` | Server route only | Must match backend `DEMO_ADMIN_PASSWORD`; enables demo buttons only on exact match |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Client (public, optional) | Enables the Stripe card form; SSLCommerz works without it |

Payment secrets (`SSLCOMMERZ_STORE_ID`, `SSLCOMMERZ_STORE_PASS`, `SSLCOMMERZ_MODE`, `STRIPE_SECRET_KEY`) and `GEMINI_API_KEY` live **only** in the backend environment.

### SSLCommerz setup

In `bechedaw-server/.env`, set `SSLCOMMERZ_MODE=sandbox` (or `live`) to match where the Store ID/Password were issued, then set `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASS` from the same merchant panel. Set `BETTER_AUTH_URL` to the public HTTPS origin of the backend so IPN callbacks can reach it. "Store Password credential mismatch" means the credentials do not match the selected gateway host, are inactive, or contain stray whitespace/quotes.

---

## Route map

### Public
| Route | Description |
| --- | --- |
| `/` | Home / hero, live categories and featured listings |
| `/categories` | Categories explorer with live listing counts |
| `/listings` | Browse, search, filter, sort, paginate |
| `/listings/[id]` | Listing details, wishlist, Buy Now checkout, chat, AI assistant |
| `/about`, `/contact`, `/terms`, `/privacy` | Informational pages |
| `/login`, `/register` | Sign-in (3 demo buttons) and Buy/Sell registration |
| `/become-seller` | Seller application with live status |
| `/payment/success`, `/payment/fail`, `/payment/cancel` | Gateway return pages with server-verified status |

### Buyer dashboard (`/dashboard/user`)
Overview, orders & order details (`/orders/[id]`), reviews, wishlist, notifications, profile, become-seller, payment history.

### Seller dashboard (`/dashboard/seller`)
Overview, listings & create/edit, sales, purchases, profile, payment history.

### Admin dashboard (`/dashboard/admin`)
Overview, users, sellers, listings, categories, orders, transactions, reviews.

Dashboard role guards (`src/components/dashboard/role-gate.tsx`) provide client-side UX checks backed by the server-verified `/auth/me` role; real authorization is enforced on every protected backend API route.

---

## Deployment notes

- Set `NEXT_PUBLIC_API_URL` to the public HTTPS origin of the deployed backend (no trailing slash).
- On the backend, set `CLIENT_URL` to the deployed frontend origin (CORS + trusted origin), `BETTER_AUTH_URL` to the public backend origin (SSLCommerz IPN), and `SSLCOMMERZ_MODE` to match the merchant credentials.
- Keep all secret keys in backend environment variables; only `NEXT_PUBLIC_*` values belong in the client build.
- Refreshing any private route preserves the session because the token is read from browser storage and the role is re-verified against `/auth/me`.
