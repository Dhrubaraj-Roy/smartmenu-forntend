# Smart Menu — Frontend

> **Production React 19 SPA** for **Smart Menu** — a multi-tenant, QR-based daily restaurant menu platform where diners see real-time dish availability without app installs and restaurant staff manage live availability from any device.

**Stack:** React 19 · Vite 8 · React Router 7 · TanStack Query 5 · Vitest + React Testing Library + MSW 3 · GitHub Actions CI · Cloudflare Workers / Vercel  
**Backend Repository:** [Smart-menu-backend](https://github.com/Dhrubaraj-Roy/Smart-menu-backend)

---

## What Makes This Repository Production-Grade

A quick overview:

| Engineering Pillar                        | How It Is Implemented in This Repo                                                                                                                                                                                                           | Primary Evidence                                                                                          |
| :---------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| **Resilient Auth & Token Lifecycle**      | Single-flight JWT refresh deduplication prevents concurrent `401` refresh races; failed requests auto-retry once after refresh and trigger global session cleanup + cache eviction on expiry.                                                | [client.js](src/services/client.js), [AuthProvider.jsx](src/context/AuthProvider.jsx)                     |
| **Optimistic UI with Atomic Rollback**    | Single-item and bulk daily availability toggles update TanStack Query caches optimistically (`onMutate`), snapshot prior state, revert atomically on error (`onError`), and revalidate both staff and public caches (`onSettled`).           | [StaffAvailabilityPage](src/pages/StaffAvailabilityPage/index.jsx)                                        |
| **Fault Isolation & Error Normalization** | Top-level React `ErrorBoundary` catches render crashes with one-click recovery; `ApiError` normalizes DRF `detail`, `non_field_errors`, field-level validation maps, and offline network failures (`status: 0`).                             | [ErrorBoundary](src/components/ErrorBoundary/index.jsx), [errorHandlers.js](src/helpers/errorHandlers.js) |
| **Automated CI Quality Gates**            | Every push and pull request runs a 4-stage GitHub Actions pipeline: Prettier formatting check, ESLint (`react-hooks` + `react-refresh`), Vitest + MSW integration suite, and production Vite bundle build.                                   | [ci.yml](.github/workflows/ci.yml)                                                                        |
| **Mock-Free-Backend Integration Tests**   | **59 tests across 13 test files** run against real HTTP client logic intercepted by Mock Service Worker (`msw`), covering auth/refresh, route guards, QR filters, optimistic rollbacks, open/close tracking, visit pings, and modal portals. | [mswServer.js](src/services/test/mswServer.js), [vitest.config.js](vitest.config.js)                      |
| **Accessible, Tokenized Design System**   | Semantic CSS custom properties (`data-theme` light/dark persistence), `createPortal` modals with `Escape` handling, scroll locking, focus management, `aria-modal` / `aria-busy` landmarks, and debounced URL-synced search.                 | [tokens.css](src/themes/tokens.css), [CategoryModalShell](src/components/CategoryModalShell/index.jsx)    |
| **Edge & Cloud Deployment Ready**         | Pre-configured SPA routing for both **Cloudflare Workers Static Assets** (`wrangler.jsonc`) and **Vercel** (`vercel.json`), with environment-aware API resolution and local `/api` dev proxy.                                                | [wrangler.jsonc](wrangler.jsonc), [vercel.json](vercel.json), [env.js](src/helpers/env.js)                |

---

## Why This Exists

Traditional printed or PDF restaurant menus stay static all year even when the kitchen sells out of items or rotates daily specials. Customers end up asking staff what is available or ordering dishes that are already gone.

Smart Menu solves this with two focused web experiences in one application:

- **Customer QR Menu (`/menu/:slug`):** Unauthenticated, mobile-first view opened directly from a table QR code. Diners browse visual category boxes split into **Available Today** and **All Dishes**, inspect items in accessible category modals, and filter in real time by dietary preference (`VEG`, `NON_VEG`, `VEGAN`, `EGG`), specials, or debounced URL-synced search.
- **Staff Portal (`/staff/...`):** JWT-protected operational dashboard where assigned restaurant staff toggle daily dish availability (via category boxes or bulk list actions), manage categories and menu items, update account settings, and print table QR codes.

---

## Architecture & Engineering Details

### 1. API Client, Session Hydration & Error Handling

- **Single-flight refresh lock ([client.js](src/services/client.js)):** When multiple parallel staff queries receive `401 Unauthorized`, a shared `refreshPromise` ensures `/api/auth/refresh/` is called once, updating stored tokens before replaying queued requests.
- **Request cancellation & timeouts:** `AbortSignal` is forwarded from TanStack Query to `fetch` so stale searches or unmounted views cancel cleanly without surfacing false errors.
- **Smart retry policy ([queryClient.js](src/helpers/queryClient.js)):** `4xx` responses fail fast without pointless retries; transient network/`5xx` errors retry once with `refetchOnWindowFocus: false` and a `30s` `staleTime`.
- **Deep-link route protection ([PrivateRoute.jsx](src/router/PrivateRoute.jsx)):** Preserves `location` state across login redirects and exposes an accessible `aria-busy` loading state while verifying existing tokens on boot.

### 2. Performance & UX Polish

- **Debounced URL-synced search ([PublicMenuPage](src/pages/PublicMenuPage/index.jsx)):** `useDebounce` (`250ms`) prevents API thrashing while typing and keeps filters shareable/reload-safe via `useSearchParams`.
- **Scroll-aware sticky header:** Uses `IntersectionObserver` on a header sentinel rather than expensive scroll event listeners.
- **Portaled modals ([CategoryModalShell](src/components/CategoryModalShell/index.jsx)):** Renders outside card overflow containers via `createPortal`, locks background body scroll, focuses the close button on open, and supports keyboard navigation (`Escape`, prev/next category).

### 3. Tech Stack

- **UI & Build:** React 19, Vite 8, `react-router-dom` v7
- **Server State:** TanStack Query v5 (`@tanstack/react-query`)
- **UI Utilities:** `qrcode.react` (`QRCodeSVG` for printable table QR codes), `lucide-react`
- **Styling:** Colocated component CSS + semantic design tokens (`src/themes/tokens.css`, persistent Light/Dark mode)
- **Quality & Testing:** ESLint 10, Prettier 3, Vitest 5, React Testing Library, `jsdom`, MSW 3

---

## Application Routes

### Customer Views (Public, No Login)

- `/` — Landing page with Staff Portal sign-in and sample QR route link
- `/menu/:slug` — Restaurant QR menu (`available_today` and `all_dishes`, dietary & specials filters, category jump pills, light/dark toggle)
- `/subscription`, `/subscription/contact` — Plan overview and onboarding inquiry routes

### Staff Portal Views (JWT Authenticated)

- `/staff/login` — Staff authentication using username or email (accounts provisioned in Django Admin)
- `/staff` — Daily Availability Board (multi-restaurant switcher, optimistic `is_available_today` toggles, bulk updates)
- `/staff/menu` — Category & dish CRUD + printable table QR code generator
- `/staff/restaurant` — Restaurant description, currency, and Cloudinary logo/banner branding
- `/staff/profile` — Staff contact details and password update

---

## Backend Integration

Connects to the Django REST API repository ([Smart-menu-backend](https://github.com/Dhrubaraj-Roy/Smart-menu-backend)):

- **Public QR Menu (`AllowAny`):** `GET /api/menu/<slug>/` (`?dietary_type=VEG|NON_VEG|VEGAN|EGG`, `?is_special=true|false`, `?search=...`) and `POST /api/menu/<slug>/visit/` (`qr` vs `direct` session tracking)
- **Staff Auth (Bearer JWT):** `POST /api/auth/login/`, `POST /api/auth/refresh/`, `GET, PATCH /api/auth/me/`, `POST /api/auth/change-password/`
- **Staff Portal (`/api/staff/`):**
  - `GET, PATCH /api/staff/restaurants/` and `PATCH /api/staff/restaurants/{id}/status/` — Assigned restaurant profile & one-click open/close toggle
  - `POST, PATCH, DELETE /api/staff/restaurants/{id}/branding/...` — Signed Cloudinary logo & banner uploads
  - `/api/staff/categories/` & `/api/staff/items/` — Scoped CRUD + filters (`Category.is_active` derived dynamically from active dishes)
  - `PATCH /api/staff/items/{id}/availability/` & `POST /api/staff/items/bulk-availability/` — Single and bulk daily availability toggles

---

## Local Setup & Verification

```bash
npm install
npm run dev            # Vite dev server at http://localhost:5173 (proxies /api -> http://127.0.0.1:8000)
```

Leave `VITE_API_BASE_URL` unset locally to use Vite's same-origin `/api` proxy (see `.env.example`), or set it to your deployed API URL without a trailing slash.

Run the full CI verification suite locally:

```bash
npm run format:check   # Prettier style check
npm run lint           # ESLint static analysis
npm run test           # Vitest + RTL + MSW integration suite (13 files, 59 tests)
npm run build          # Production Vite bundle -> dist/
```

---

## Production Deployment

### Option A: Cloudflare Workers (Static Assets)

- Configured in `wrangler.jsonc` (`directory: "./dist"`, `not_found_handling: "single-page-application"`).
- Build with `VITE_API_BASE_URL=https://<your-api-domain> npm run build` and deploy `./dist` via Wrangler.

### Option B: Vercel

- SPA rewrites pre-configured in `vercel.json` (`"/(.*)" -> "/index.html"`).
- Set `VITE_API_BASE_URL` in Vercel Environment Variables (no trailing slash) and add your Vercel origin to `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` on the backend.

---

## Project Roadmap

- [x] **Milestone 1:** Repository setup, Vite + React tooling, linting, folder architecture & GitHub Actions CI
- [x] **Milestone 2:** API client, single-flight JWT refresh & protected staff routes
- [x] **Milestone 3:** Customer QR Public Menu (`/menu/:slug`) with availability sections, filters & retry states
- [x] **Milestone 4:** Staff Portal — Daily Availability Board (multi-restaurant switcher, optimistic toggles, bulk actions)
- [x] **Milestone 5:** Staff Portal — Category/Dish CRUD, staff profile settings & printable table QR codes
- [x] **Milestone 6:** Automated tests (Vitest + RTL + MSW), accessibility polish & production deployment config
- [x] **Milestone 7:** Visual category boxes, category modal drilldown & Cloudflare Workers deploy support
- [x] **Milestone 8:** Restaurant profile & Cloudinary branding, one-click open/close toggle & live customer closed tracking
- [x] **Milestone 9:** QR source tagging (`?src=qr`) & session-guarded public menu visit tracking
