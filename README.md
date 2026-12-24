<p>
  <a href="https://trysmartmenu.in">
    <img alt="Smart Menu — Live QR & NFC Menus, Table Ordering, and Kitchen Bills" src="./assets/readme/banner.jpg" width="900">
  </a>
</p>

# Menus That Update As Fast As Your Kitchen.

[![Frontend CI](https://github.com/Dhrubaraj-Roy/smartmenu-forntend/actions/workflows/ci.yml/badge.svg)](https://github.com/Dhrubaraj-Roy/smartmenu-forntend/actions/workflows/ci.yml)
[![Live App](https://img.shields.io/badge/live-trysmartmenu.in-9fe0cf?labelColor=034F46&logo=cloudflare&logoColor=white)](https://trysmartmenu.in)
[![React](https://img.shields.io/badge/React-19-9fe0cf?labelColor=034F46&logo=react&logoColor=white)](#tech-stack)
[![Vite](https://img.shields.io/badge/Vite-8-EFEADF?labelColor=034F46&logo=vite&logoColor=white)](#tech-stack)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-EFEADF?labelColor=034F46&logo=reactquery&logoColor=white)](#architecture--engineering-details)
[![Tests](https://img.shields.io/badge/tests-85_passing-9fe0cf?labelColor=034F46&logo=vitest&logoColor=white)](#local-setup--verification)
[![License: MIT](https://img.shields.io/badge/license-MIT-9fe0cf?labelColor=034F46)](LICENSE)

Live QR and NFC tap-to-open menus for restaurants. Real-time dish availability, table ordering, and kitchen bills—zero app installs.

- **Live Demo:** [trysmartmenu.in](https://trysmartmenu.in) — click **Preview Demo Live Menu** or **[Try Table 1 Ordering](https://trysmartmenu.in/menu/demo-restaurant/table/1)** (no sign-up required)
- **Staff Portal Demo:** [trysmartmenu.in/staff/login](https://trysmartmenu.in/staff/login) — Username: `Testuser` · Password: `Testing111@`
- **Backend API:** [Dhrubaraj-Roy/Smart-menu-backend](https://github.com/Dhrubaraj-Roy/Smart-menu-backend)

**Smart Menu** turns every table QR code and NFC tag into a live window into your kitchen. Guests scan or tap to see **only what's cooking right now**, order straight from their table, and follow live kitchen status—while staff flip dish availability, accept orders with sound alerts, and settle simple-sum table bills from any browser.

**Built for** cafés, bistros, and busy restaurant teams whose daily specials and sold-out dishes change faster than printed menus or static PDFs ever could.

<p align="center">
  <img src="./assets/readme/landing-page.jpg" alt="Smart Menu landing page showing the live interactive Customer QR Menu preview with Spice Garden Kitchen, QR code, NFC tag badge, and dietary filters." width="900">
</p>

Printed menus and zoomed-in PDFs break the moment your kitchen sells out of the last paneer tikka or rotates a weekend special. Guests end up ordering dishes that are already gone, and staff spend service apologizing at the table.

This repository is the **production React 19 SPA** powering Smart Menu—engineered with single-flight JWT refresh, optimistic TanStack Query mutations with atomic rollback, real-time Server-Sent Events (`SSE`) with polling fallback, and an MSW-backed integration suite.

## Quick Start (60-second setup)

### 1. Run locally

<details open>
<summary><strong>Local Development</strong> (Node 22+ & Vite dev proxy)</summary>

```bash
git clone https://github.com/Dhrubaraj-Roy/smartmenu-forntend.git && cd smartmenu-forntend
npm install
npm run dev
```

Opens at `http://localhost:5173`. Leave `VITE_API_BASE_URL` unset locally to use Vite's built-in `/api` proxy to `http://127.0.0.1:8000` (see [.env.example](.env.example)), or point it at your deployed Django API without a trailing slash.

</details>

<details>
<summary><strong>Production Deploy</strong> (Cloudflare Workers or Vercel)</summary>

**Option A — Cloudflare Workers Static Assets** (`wrangler.jsonc`):

```bash
VITE_API_BASE_URL=https://smart-menu-backend-zkob.onrender.com npm run build
npx wrangler deploy
```

Pre-configured with `directory: "./dist"` and `not_found_handling: "single-page-application"`.

**Option B — Vercel** (`vercel.json`):

- SPA rewrites are pre-configured (`"/(.*)" -> "/index.html"`).
- Set `VITE_API_BASE_URL` in Vercel Environment Variables (no trailing slash) and add your frontend origin to `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` on the backend.

</details>

### 2. Verify everything locally

```bash
npm run format:check   # Prettier style check
npm run lint           # ESLint static analysis
npm run test           # Vitest + RTL + MSW integration suite (15 files, 85 tests)
npm run build          # Production Vite bundle -> dist/
```

### 3. Staging & Preview Environment (`dev` branch)

Merges to `dev` deploy an isolated **Cloudflare Workers Preview** (`wrangler.jsonc` → `npx wrangler preview`) wired via preview-scoped `VITE_API_BASE_URL` to a dedicated **Render** staging API and **Neon PostgreSQL `dev` branch**.
Every UI flow, CORS policy, and API change is verified end-to-end with zero production impact before promoting `dev` → `production`.

## Why Smart Menu Exists

### #1: Static Menus Lie When the Kitchen Sells Out

> "There is nothing more disappointing than ordering your favorite dish, only to hear it ran out twenty minutes ago."

**The Problem**: Printed cards and static PDF links stay frozen all year while kitchens run out of prep, pause table ordering during a rush, or swap daily specials.

**The Fix** is a live menu synchronized to the kitchen in real time:

- **Read-Only QR Menu (`/menu/:slug`)**: Unauthenticated, mobile-first view split into **Available Today** and **All Dishes** with category jump pills, accessible category modals, and light/dark theme persistence.
- **Instant Filtering**: Guests filter by dietary preference (`Veg`, `Non-Veg`, `Vegan`, `Contains Egg`), specials, or debounced URL-synced search (`250ms`).
- **QR + NFC Ready**: Works with standard camera QR scans or ₹50 tap-to-open NFC table tags—no app install required.

### #2: Staff Shouldn't Fight Slow Portals During Dinner Rush

> "During service, every extra tap costs the kitchen time."

**The Problem**: Updating an old POS or editing a PDF menu takes minutes and reloads the whole screen—so staff stop updating it mid-shift.

**The Fix** is the **Daily Availability Board** (`/staff`), built for sub-second updates:

- **Optimistic UI with Atomic Rollback**: Single-item and bulk daily availability toggles update TanStack Query caches immediately (`onMutate`), snapshot prior state, revert cleanly on error (`onError`), and revalidate both staff and public caches (`onSettled`).
- **One-Click Service Controls**: Switch restaurants from the header, flip **Open / Closed**, search or filter by dietary type, and toggle entire category boxes at once.

<p align="center">
  <img src="./assets/readme/staff-availability.jpg" alt="Smart Menu Staff Portal Daily Availability Board showing active restaurant switcher, Open toggle, search, dietary filters, and category availability cards." width="900">
</p>

### #3: Real-Time Table Ordering & Simple-Sum Kitchen Bills

> "Guests want to order at their pace; kitchens want one clear queue and one clean bill."

**The Problem**: Heavy POS suites force app downloads, show confusing running totals before confirmation, or hammer servers with wasteful polling.

**The Fix** connects guest phones and kitchen tablets over a single ref-counted **Server-Sent Events (`SSE`)** pipeline:

- **Table QR Ordering (`/menu/:slug/table/:tableNumber`)**: Guests add **Available Today** items to a persistent 12-hour cart, place orders directly to the kitchen, and watch live status transitions (`Waiting for Kitchen` → `Preparing` → `Ready to Serve` → `Served` / `Declined`).
- **Kitchen & Bills (`/staff/kitchen`)**: Staff receive live sound-alerted orders (`notification.mp3` + Web Audio fallback), advance order states, toggle `Table Orders: On/Off`, and settle simple-sum per-table bills.
- **2-Mode QR Builder (`/staff/menu`)**: Generate printable **Table Ordering QR** cards (table-numbered) or **Read-Only Menu QR** cards in seconds.

<p align="center">
  <img src="./assets/readme/realtime-flow.jpg" alt="Real-Time QR and Kitchen Sync Flow connecting Guest Phone, Django 6 ASGI API, and Staff Portal via bidirectional API calls and Live SSE Push." width="900">
</p>

## Reference

### Architecture & Engineering Details

| Engineering Pillar                        | How It Is Implemented in This Repo                                                                                                                                                                                                 | Primary Evidence                                                                                          |
| :---------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------- |
| **Resilient Auth & Token Lifecycle**      | Single-flight JWT refresh lock prevents concurrent `401` refresh races; failed requests auto-retry once after refresh and trigger global session cleanup + cache eviction on expiry.                                               | [client.js](src/services/client.js), [AuthProvider.jsx](src/context/AuthProvider.jsx)                     |
| **Optimistic UI with Atomic Rollback**    | Single-item and bulk daily availability toggles update TanStack Query caches optimistically (`onMutate`), snapshot prior state, revert atomically on error, and revalidate staff/public caches.                                    | [StaffAvailabilityPage](src/pages/StaffAvailabilityPage/index.jsx)                                        |
| **Real-Time SSE with Smart Fallback**     | Persistent `fetch()` + `ReadableStream` SSE client shares one ref-counted stream per route, pauses periodic polling while connected, pauses idle guest streams on hidden tabs, and falls back to polling with exponential backoff. | [realtime.js](src/services/realtime.js), [menu/index.js](src/services/menu/index.js)                      |
| **Fault Isolation & Error Normalization** | Top-level React `ErrorBoundary` catches render crashes with one-click recovery; `ApiError` normalizes DRF `detail`, `non_field_errors`, field validation maps, and offline failures (`status: 0`).                                 | [ErrorBoundary](src/components/ErrorBoundary/index.jsx), [errorHandlers.js](src/helpers/errorHandlers.js) |
| **Performance & Accessibility Polish**    | `IntersectionObserver` sticky headers, `AbortSignal` request cancellation, `createPortal` modals with `Escape` handling, scroll locking, focus management, and semantic `data-theme` tokens.                                       | [tokens.css](src/themes/tokens.css), [CategoryModalShell](src/components/CategoryModalShell/index.jsx)    |
| **Mock-Free-Backend Integration Tests**   | **85 tests across 15 test files** execute real HTTP client logic intercepted by Mock Service Worker (`msw`), covering auth refresh, route guards, QR filters, SSE push, kitchen audio alerts, billing, and rollbacks.              | [mswServer.js](src/services/test/mswServer.js), [vitest.config.js](vitest.config.js)                      |
| **Automated CI Quality Gates**            | Every push and PR runs Prettier formatting, ESLint (`react-hooks` + `react-refresh`), Vitest + MSW tests, and the production Vite bundle build.                                                                                    | [ci.yml](.github/workflows/ci.yml)                                                                        |

<details>
<summary><strong>Application Routes</strong> (Public & Staff Portal)</summary>

**Customer Views (Public, No Login)**

- `/` — Landing page with interactive demo, capabilities, NFC combo info, Staff Portal sign-in, and sample QR & table-ordering links
- `/menu/:slug` — Read-only restaurant QR menu (`available_today` and `all_dishes`, dietary & specials filters, category jump pills, light/dark toggle)
- `/menu/:slug/table/:tableNumber` — Table-specific QR ordering with cart controls (`DishQuantityControl`), live status banner, and `TableOrderDrawer`
- `/subscription`, `/subscription/contact` (and `/staff/register`, `/staff/register/contact`) — Plan overview and onboarding inquiry routes

**Staff Portal Views (JWT Authenticated)**

- `/staff/login` — Staff authentication using username or email
- `/staff` — Daily Availability Board (multi-restaurant switcher, optimistic `is_available_today` toggles, bulk updates)
- `/staff/kitchen` — **Kitchen & Bills** live queue (`Accept`, `Reject`/`Cancel`, `Mark Ready`, `Mark Served`), sound alerts, `Table Orders: On/Off` switch, and per-table simple-sum **Table Bills**
- `/staff/menu` — Category & dish CRUD + printable 2-mode QR card builder (`Table Ordering QR` vs `Read-Only Menu QR`)
- `/staff/restaurant` — Restaurant description, currency, `Table QR Ordering` toggle, and Cloudinary logo/banner branding
- `/staff/profile` — Staff contact details and password update

</details>

<details>
<summary><strong>Tech Stack & Backend Integration</strong></summary>

### Tech Stack

- **UI & Build:** React 19, Vite 8, `react-router-dom` v7
- **Server State:** TanStack Query v5 (`@tanstack/react-query`)
- **UI Utilities:** `qrcode.react` (`QRCodeSVG`), `lucide-react`
- **Styling:** Colocated component CSS + semantic design tokens ([tokens.css](src/themes/tokens.css), Light/Dark persistence)
- **Quality & Testing:** ESLint 10, Prettier 3, Vitest 5, React Testing Library, `jsdom`, MSW 3

### Backend Integration

Connects to [Smart-menu-backend](https://github.com/Dhrubaraj-Roy/Smart-menu-backend):

- **Public QR Menu & Table Orders (`AllowAny`):** `GET /api/menu/<slug>/`, `POST /api/menu/<slug>/visit/`, `GET /api/menu/<slug>/events/`, and `GET, POST /api/menu/<slug>/table/<table_number>/orders/` (+ `/events/`)
- **Staff Auth (Bearer JWT):** `POST /api/auth/login/`, `POST /api/auth/refresh/`, `GET, PATCH /api/auth/me/`, `POST /api/auth/change-password/`
- **Staff Portal (`/api/staff/`):** Restaurant status & branding (`Cloudinary`), category/dish CRUD, single & bulk daily availability toggles, live kitchen order queue (`/orders/`, `/orders/summary/`, `/orders/{id}/status/`), simple-sum table bills (`/bills/`, `/mark-paid/`), and real-time SSE (`/staff/events/`)

</details>

<details>
<summary><strong>Project Milestones</strong></summary>

- [x] **Milestone 1:** Repository setup, Vite + React tooling, linting, folder architecture & GitHub Actions CI
- [x] **Milestone 2:** API client, single-flight JWT refresh & protected staff routes
- [x] **Milestone 3:** Customer QR Public Menu (`/menu/:slug`) with availability sections, filters & retry states
- [x] **Milestone 4:** Staff Portal — Daily Availability Board (multi-restaurant switcher, optimistic toggles, bulk actions)
- [x] **Milestone 5:** Staff Portal — Category/Dish CRUD, staff profile settings & printable table QR codes
- [x] **Milestone 6:** Automated tests (Vitest + RTL + MSW), accessibility polish & production deployment config
- [x] **Milestone 7:** Visual category boxes, category modal drilldown & Cloudflare Workers deploy support
- [x] **Milestone 8:** Restaurant profile & Cloudinary branding, one-click open/close toggle & live customer closed tracking
- [x] **Milestone 9:** QR source tagging (`?src=qr`) & session-guarded public menu visit tracking
- [x] **Milestone 10:** Table QR ordering (`/menu/:slug/table/:tableNumber`), live kitchen notification queue with audio alerts (`/staff/kitchen`), simple-sum Table Bills, `Table Orders: On/Off` switch, and 2-mode QR builder

</details>

## License

[MIT](LICENSE) © [Dhrubaraj Roy](https://github.com/Dhrubaraj-Roy) · Live at [trysmartmenu.in](https://trysmartmenu.in)
