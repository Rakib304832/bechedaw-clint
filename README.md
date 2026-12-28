<div align="center">

# Bechedaw

### A trusted marketplace for pre-owned goods in Bangladesh

Buy safely. Sell confidently. Manage everything from one clean dashboard.

[![Next.js](https://img.shields.io/badge/Next.js-16.5.3-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**[Quick Start](#-quick-start)** · **[Features](#-feature-map)** · **[Google Sign-In](#-google-sign-in)** · **[Routes](#-route-map)** · **[Config](#%EF%B8%8F-configuration)** · **[Troubleshooting](#-troubleshooting)**

</div>

---

## ✨ What is Bechedaw?

**Bechedaw** is a full-stack community marketplace frontend (Next.js App Router) for buying and selling pre-owned goods in Bangladesh. It connects to the Bechedaw Express API for real listings, auth, orders, reviews, payments, and admin operations.

> [!NOTE]
> This repo is the **client**. For real data/auth, run the companion backend API and point `NEXT_PUBLIC_API_URL` to it.

## 🧭 Feature Map

<table>
  <tr>
    <td valign="top" width="50%">
      <h3>🛍️ Marketplace</h3>
      <ul>
        <li>Browse/search/filter listings</li>
        <li>Listing details with seller context</li>
        <li>Category discovery</li>
        <li>Responsive, mobile-friendly UI</li>
      </ul>
    </td>
    <td valign="top" width="50%">
      <h3>🔐 Authentication</h3>
      <ul>
        <li>Email/password login & register</li>
        <li><b>Continue with Google</b> (BetterAuth social)</li>
        <li>Role-based redirect after sign-in</li>
        <li>Server-verified session via <code>/auth/me</code></li>
      </ul>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>👤 Buyer / Seller</h3>
      <ul>
        <li>Buyer dashboard, orders, wishlist, reviews</li>
        <li>Seller listing management & sales</li>
        <li>Become-a-seller application flow</li>
        <li>Profile management</li>
      </ul>
    </td>
    <td valign="top">
      <h3>🛡️ Admin</h3>
      <ul>
        <li>Users, sellers, listings moderation</li>
        <li>Orders, transactions, categories</li>
        <li>Reviews moderation with pagination</li>
        <li>Protected admin workspace</li>
      </ul>
    </td>
  </tr>
</table>

## ⚡ Quick Start

<details open>
<summary><b>1) Install</b></summary>

```bash
npm install
```
</details>

<details open>
<summary><b>2) Configure environment</b></summary>

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

</details>

<details open>
<summary><b>3) Run the app</b></summary>

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).
</details>

<details>
<summary><b>Production build</b></summary>

```bash
npm run build
npm run start
```
</details>

## 🔑 Google Sign-In

The login and register pages include **Continue with Google**.

| Piece | How it works |
|---|---|
| Client trigger | `better-auth` client `signIn.social({ provider: "google", callbackURL })` |
| Backend endpoint | BetterAuth social sign-in route mounted by API: `POST /api/v1/auth/sign-in/social` |
| Callback | Browser returns to `/auth/google/callback` |
| Session exchange | Client calls `GET /api/v1/auth/token` (with API session cookie) to get app JWT |
| Final redirect | Client verifies user via `/api/v1/auth/me`, stores session, redirects by role |

> [!IMPORTANT]
> The correct BetterAuth social sign-in call is **POST** `/api/v1/auth/sign-in/social` (the client uses `signIn.social()`). A plain GET to that route will not start the OAuth flow.

## 🗺️ Route Map

<details>
<summary><b>Public routes</b></summary>

| Route | Purpose |
|---|---|
| `/` | Home / landing |
| `/listings` | Browse listings |
| `/listings/[id]` | Listing detail |
| `/categories` | Category browse |
| `/login` | Sign in (email/password + Google) |
| `/register` | Register (email/password + Google) |
| `/auth/google/callback` | Completes Google sign-in |
| `/about` | About page |
| `/contact` | Contact page |

</details>

<details>
<summary><b>Dashboard routes</b></summary>

| Area | Examples |
|---|---|
| Buyer/User | `/dashboard/user`, `/dashboard/user/orders`, `/dashboard/user/wishlist`, `/dashboard/user/reviews` |
| Seller | `/dashboard/seller`, `/dashboard/seller/listings`, `/dashboard/seller/listings/create`, `/dashboard/seller/sales` |
| Admin | `/dashboard/admin`, `/dashboard/admin/users`, `/dashboard/admin/listings`, `/dashboard/admin/reviews`, `/dashboard/admin/orders` |

</details>

## ⚙️ Configuration

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | Base URL of Bechedaw API (e.g. `http://localhost:5000`) |

<details>
<summary><b>Backend expectations (for Google login)</b></summary>

The backend must have BetterAuth Google provider configured:

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `CLIENT_URL` / trusted origins including the frontend URL
- API mounted at `/api/v1/auth/*` with BetterAuth handler

</details>

## 🧪 Checks and Troubleshooting

```bash
npm run lint   # lint (may report pre-existing repo warnings/errors)
npm run build  # production build check
```

<details>
<summary><b>Common issues</b></summary>

- **Can't reach API**: make sure backend is running and `NEXT_PUBLIC_API_URL` is correct.
- **Google sign-in fails**: verify backend Google OAuth env vars and Google Console redirect URI (`http://localhost:5000/api/v1/auth/callback/google` for local API).
- **401/403 in dashboard**: sign in again; session is verified against `/api/v1/auth/me`.
- **Admin reviews error "limit <= 50"**: fixed by using paginated requests with `limit <= 50`.

</details>

## 🚀 Deployment (Vercel)

1. Import the repo into Vercel.
2. Set `NEXT_PUBLIC_API_URL` to your deployed API URL.
3. Deploy.

```bash
# optional CLI deploy
npx vercel --yes
```

> [!TIP]
> After deploy, confirm the frontend URL is allowed by the backend CORS/trusted origins and that Google OAuth callback/origins include your deployed domains.

## 📁 Project Structure

```text
src/
  app/                 # Next.js App Router pages
    (public)/          # Public pages (login/register/listings/etc.)
    dashboard/         # Role-based dashboards
  components/          # UI and feature components
  lib/                 # API client, auth, loaders, adapters
public/                # Static assets
```

## 🤝 Contributing

- Keep changes focused and consistent with existing patterns.
- Run `npm run build` before pushing.
- Don't commit secrets or `.env.local`.

---

<div align="center">

**Built for the Bechedaw community.**

</div>
