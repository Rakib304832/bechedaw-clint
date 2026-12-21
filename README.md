# Bechedaw.com — Client

The client-side web app for **Bechedaw.com**, a verified community marketplace for buying and selling pre-owned goods in Bangladesh.

## Overview

Bechedaw replaces informal, unverified social media buy-and-sell groups with a structured, secure, and trusted platform. This repository contains the **Next.js (App Router)** frontend.

### Core features (UI)
- Public marketplace: home, browse listings (search/filter/sort), listing details, categories
- AI shopping assistant UI on listing details (Gemini-powered via backend proxy)
- Auth screens: login, register (buyer/seller), become-a-seller application
- Role-based dashboards: Buyer, Seller, Admin (orders, reviews, listings, moderation, analytics)
- Responsive, modern UI with 3D/motion accents (Framer Motion)

## Tech stack
- Next.js (App Router) + TypeScript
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

## Project structure (key paths)
- `src/app/(public)/` — public pages (home, listings, categories, about, contact, auth)
- `src/app/dashboard/` — buyer/seller/admin dashboards
- `src/components/` — UI, 3D, AI, dashboard components
- `src/lib/` — types and mock data (UI)

## Notes
- This is the **client-only** repo. API/auth/payments/AI are handled by the backend service.
- Do not commit secrets. Use `.env.local` for public client config (e.g. `NEXT_PUBLIC_API_BASE_URL`).
