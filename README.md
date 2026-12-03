# Smart Menu — Frontend

React frontend for **Smart Menu**, a QR-based daily menu system built for restaurants so customers always know what dishes are actually available before they order.

## Why This Exists

Traditional printed or PDF restaurant menus stay static all year even when the kitchen sells out of items or runs daily specials. Customers end up asking staff what is available or ordering dishes that are already gone.

Smart Menu solves this with two focused web experiences in one frontend app:

- **Customer QR Menu (`/menu/:slug`):** Unauthenticated, mobile-first view opened directly from a table QR code. Customers browse categorized food-photo boxes with **Available Today** and **All Dishes** tabs, open category popups to inspect dishes, and filter instantly by dietary preference, specials, or search.
- **Staff Portal (`/staff/...`):** Authenticated dashboard for restaurant staff (assigned by the developer/superuser in Django Admin) to toggle daily availability via category boxes or list view, bulk-update sold-out dishes, manage categories and dishes, update their profile/password, and print table QR codes.

## Tech Stack

- **Framework & Language:** React 19 (JSX / JavaScript) + Vite
- **Routing:** React Router (`react-router-dom`)
- **Server State & Caching:** TanStack Query (`@tanstack/react-query`)
- **QR Code Generation:** `qrcode.react` (`QRCodeSVG`)
- **Styling & Icons:** Semantic CSS custom properties (`src/themes/tokens.css` with persistent Light/Dark mode + colocated `styles.css` per component/layout/page) & `lucide-react`
- **Testing & Quality:** ESLint, Prettier, Vitest, React Testing Library, MSW

## Application Routes

### Customer Views (Public, No Login)

- `/` — Landing page with Staff Portal sign-in and sample QR route link
- `/menu/:slug` — Restaurant QR menu (`available_today` section first, `all_dishes` section below, segmented dietary & specials filters, category jump pills, light/dark toggle)

### Staff Portal Views (JWT Authenticated)

- `/staff/login` — Staff login using username or email (no public self-signup)
- `/staff` — Daily Availability Board (restaurant switcher, one-tap optimistic `is_available_today` toggles + bulk availability updates)
- `/staff/menu` — Category & dish CRUD + printable table QR code generator
- `/staff/profile` — Staff contact details and password update

## Backend Integration

This frontend connects to the separate Django REST API repository ([Smart-menu-backend](https://github.com/Dhrubaraj-Roy/Smart-menu-backend)):

- **Public QR Menu (`AllowAny`):** `GET /api/menu/<slug>/` (supports `?dietary_type=VEG|NON_VEG|VEGAN|EGG`, `?is_special=true|false`, `?search=...`)
- **Staff Auth (Bearer JWT):** `POST /api/auth/login/`, `POST /api/auth/refresh/`, `GET, PATCH /api/auth/me/`, `POST /api/auth/change-password/`
- **Staff Portal (`/api/staff/`):**
  - `GET /api/staff/restaurants/` — assigned restaurants (read-only)
  - `/api/staff/categories/` & `/api/staff/items/` — CRUD + filters (`Category.is_active` updates automatically based on active dishes)
  - `PATCH /api/staff/items/{id}/availability/` & `POST /api/staff/items/bulk-availability/` — single and bulk daily availability toggles

## Local Setup

```bash
npm install
npm run dev            # starts Vite dev server at http://localhost:5173 (proxies /api to http://127.0.0.1:8000)
```

Verification scripts:

```bash
npm run format:check
npm run lint
npm run test
npm run build
```

## Production Deployment (Vercel + Render + Neon)

1. Deploy `frontend/` to Vercel with `vercel.json` SPA rewrites already included (`"/(.*)" -> "/index.html"`).
2. Set `VITE_API_BASE_URL` in Vercel Environment Variables to your live Render backend URL (for example `https://smart-menu-api.onrender.com`, without a trailing slash).
3. Add your production Vercel origin to `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` on the Render Django service.

## Project Roadmap

- [x] **Milestone 1:** Repository setup, Vite + React (JSX) tooling, linting, folder architecture & CI
- [x] **Milestone 2:** API client, JWT auth session (`login`, silent `refresh`, protected staff routes)
- [x] **Milestone 3:** Customer QR Public Menu (`/menu/:slug`) with two-section layout, filters & error states
- [x] **Milestone 4:** Staff Portal — Daily Availability Board (restaurant switcher, optimistic toggles, bulk actions)
- [x] **Milestone 5:** Staff Portal — Category/Dish CRUD, staff profile settings & printable table QR codes
- [x] **Milestone 6:** Automated tests (Vitest + RTL + MSW), accessibility polish & production deployment
- [x] **Milestone 7:** Visual category boxes, HD food photography, category modal drilldown & Cloudflare Workers deploy
