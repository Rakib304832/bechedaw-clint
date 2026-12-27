<div align="center">

# Bechedaw

### A community marketplace for pre-owned goods in Bangladesh

Browse local listings, shop from reviewed sellers, or start selling through a role-based marketplace.

[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-000000?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.1-149ECA?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Better Auth](https://img.shields.io/badge/Auth-Better_Auth-111827)](https://www.better-auth.com/)

[Features](#what-you-can-do) · [Get started](#get-started) · [Google sign-in](#google-sign-in) · [Routes](#route-guide) · [Configuration](#configuration)

</div>

---

Bechedaw is the **frontend client** for a full-stack buy-and-sell marketplace. This repository contains the Next.js application; marketplace data, account verification, and protected operations are served by the companion Express API.

<details>
<summary><strong>Contents</strong></summary>

- [What you can do](#what-you-can-do)
- [How the app fits together](#how-the-app-fits-together)
- [Get started](#get-started)
- [Google sign-in](#google-sign-in)
- [Demo accounts](#demo-accounts)
- [Route guide](#route-guide)
- [Configuration](#configuration)
- [Checks and troubleshooting](#checks-and-troubleshooting)
- [Deployment](#deployment)

</details>

## What you can do

| Marketplace | Buyer account | Seller account | Admin workspace |
| --- | --- | --- | --- |
| Search, filter, sort, and paginate listings | Manage orders, reviews, wishlist, and profile | Create and manage listings, sales, and profile | Review users, sellers, listings, orders, categories, and reviews |
| View listing details and seller information | Track order and payment status | Manage shipping and sales | Moderate marketplace activity and view analytics |
| Ask the listing-page AI assistant | Apply to become a seller | Seller access depends on admin approval | Review protected actions through the backend API |

Other client features include email/password authentication, Google sign-in, responsive navigation, loading and error states, and payment return pages.

## How the app fits together

```mermaid
flowchart LR
  Visitor[Buyer, seller, or admin] --> Web[Next.js client]
  Web -->|REST requests under /api/v1| API[Bechedaw Express API]
  API --> Data[(Marketplace data)]
  Web -->|Google OAuth through Better Auth| Auth[Backend auth service]
  Auth --> Google[Google]
  Auth -->|callback and session token| Web
```

The client uses a bearer token for authenticated API requests and checks the user role with the backend. Client-side route guards improve navigation UX; **the backend remains responsible for authorization**.

## Get started

### Requirements

- Node.js **20.9 or newer**
- npm
- The companion Bechedaw API running locally, with its required services configured

### 1. Configure the API origin

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

The same variable is used by the browser and server-side API calls. Do not put backend secrets in `NEXT_PUBLIC_*` variables.

### 2. Install and run

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Start the companion API separately; its health endpoint is typically `http://localhost:5000/health`.

### Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create and type-check the production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Google sign-in

The login and registration pages use Better Auth's client SDK. The API origin, OAuth credentials, and trusted origins must be configured on the backend.

```mermaid
sequenceDiagram
  participant Page as Login or register
  participant API as Better Auth API
  participant Google
  participant Callback as Client callback

  Page->>API: POST /api/v1/auth/sign-in/social
  API-->>Page: Google authorization URL
  Page->>Google: Redirect to consent
  Google->>Callback: Return to /auth/google/callback
  Callback->>API: GET /api/v1/auth/token
  API-->>Callback: App JWT
  Callback->>API: Verify identity at /api/v1/auth/me
  Callback-->>Page: Open dashboard for verified role
```

> **Endpoint note:** `signIn.social({ provider: "google" })` initiates sign-in with **POST** `/api/v1/auth/sign-in/social`. **GET** `/api/v1/auth/token` is a separate endpoint used after the callback to exchange the Better Auth session for the app's JWT.

Role destinations are `/dashboard/admin` for admins, `/dashboard/seller` for approved sellers, and `/dashboard/user` for buyers and sellers awaiting approval.

## Demo accounts

Demo sign-in is optional and appears only when the backend seed uses the expected demo password. The Next.js `/api/demo` route brokers the request server-side so the demo password is not sent in the browser bundle.

<details>
<summary><strong>Show local demo account details</strong></summary>

These are local seed accounts, not production credentials. They work only when the companion API has the matching demo seed enabled.

| Role | Email | Dashboard |
| --- | --- | --- |
| Admin | `admin@bechedaw.demo` | `/dashboard/admin` |
| Buyer | `buyer@bechedaw.demo` | `/dashboard/user` |
| Approved seller | `seller@bechedaw.demo` | `/dashboard/seller` |

The local demo seed uses `Demo123`. Do not reuse demo credentials in production.

</details>

## Route guide

<details>
<summary><strong>Public marketplace</strong></summary>

| Route | What it contains |
| --- | --- |
| `/` | Marketplace home, categories, and featured listings |
| `/categories` | Category explorer |
| `/listings` | Listing search, filters, sorting, and pagination |
| `/listings/[id]` | Listing details, seller information, and AI assistant |
| `/login` | Sign in, including Google and optional demo accounts |
| `/register` | Create a buyer or seller account |
| `/become-seller` | Seller application |
| `/about`, `/contact`, `/terms`, `/privacy` | Information and policy pages |

</details>

<details>
<summary><strong>Buyer dashboard · <code>/dashboard/user</code></strong></summary>

Overview, orders and order details, reviews, wishlist, notifications, profile, seller application, and payment history.

</details>

<details>
<summary><strong>Seller dashboard · <code>/dashboard/seller</code></strong></summary>

Overview, listings and listing editor, sales, purchases, profile, and payment history. Seller permissions depend on the account's approval status.

</details>

<details>
<summary><strong>Admin dashboard · <code>/dashboard/admin</code></strong></summary>

Overview, users, sellers, listings, categories, orders, transactions, and reviews.

</details>

## Configuration

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Client and server | Base URL of the Express API; defaults to `http://localhost:5000` |
| `DEMO_ADMIN_EMAIL` | Server only | Admin email used by the optional `/api/demo` flow |
| `DEMO_ADMIN_PASSWORD` | Server only | Enables demo buttons when it matches the local demo seed password |

The repository includes `.env.example` as a starting point. Copy only the variables needed for your environment into `.env.local`; never commit `.env.local`.

<details>
<summary><strong>Backend-only setup notes</strong></summary>

- Configure Google OAuth credentials and the frontend callback/trusted origin in the backend.
- Configure payment provider secrets and Gemini credentials in the backend environment, never in the frontend.
- For deployment, set the backend's client-origin/CORS configuration to the deployed frontend origin.
- Set the backend's public auth URL and payment-provider callback settings to match its deployed HTTPS origin.

</details>

## Checks and troubleshooting

### Before opening a pull request

```bash
npm run lint
npm run build
```

### Common local issues

| Symptom | Check |
| --- | --- |
| Marketplace data does not load | Confirm the API is running and `NEXT_PUBLIC_API_URL` points to it |
| Google sign-in fails after consent | Check backend OAuth credentials, callback URL, trusted origins, and API cookie settings |
| Demo buttons are missing | Confirm the backend seed and server-side demo environment are configured for local use |
| Port 3000 is already in use | Stop your other local dev server or use the alternate port printed by Next.js |

## Deployment

1. Deploy the companion API and configure its production database, auth providers, and integrations.
2. Set `NEXT_PUBLIC_API_URL` to the public HTTPS API origin when building the frontend.
3. Configure the backend to trust the deployed frontend origin and register the Google OAuth callback URL.
4. Deploy this app with `npm run build` and `npm run start`, or use your hosting provider's Next.js integration.
5. Keep all backend secrets in the backend environment; expose only values explicitly intended for the browser.

Protected API operations must still be authorized by the backend. A hidden dashboard link or client-side role check is not a security boundary.
