# LaundryAPP - Task List (Complete Development Plan)

> **Total Estimated Time: 18 jam (2.25 hari)**  
> **Methodology:** Non-stop execution, no approval gates  
> **Start:** `git init` → **End:** Production deployed + WPF ready

---

## 📋 PHASE 0: FOUNDATION & INFRA (60 menit)

| # | Task | Estimasi | Status | Notes |
|---|------|----------|--------|-------|
| 0.1 | Monorepo structure + `.gitignore`, `README.md`, `LICENSE` | 10 menit | ⬜ | Use existing Laundry_APP folder |
| 0.2 | `docker-compose.yml`: PostgreSQL 16 + Redis 7 + pgAdmin | 15 menit | ⬜ | Ports: 5432, 6379, 5050 |
| 0.3 | `.env.example` + `.env.local` template (JWT, DB, Redis, WA, Maps) | 10 menit | ⬜ | Copy from earlier draft |
| 0.4 | GitHub repo init + branch `main` + `develop` | 10 menit | ⬜ | Already has .git |
| 0.5 | GitHub Actions: `ci.yml`, `cd-web.yml`, `cd-api.yml` | 15 menit | ⬜ | Vercel + Render deploy |

**Deliverable:** `docker-compose up -d` → DB ready, CI/CD passes

---

## 📋 PHASE 1: BACKEND CORE (6 jam)

| # | Task | Estimasi | Status | Notes |
|---|------|----------|--------|-------|
| 1.1 | **Laundry.Domain**: Entities, Enums, Domain Events | 60 menit | ⬜ | User, Store, Outlet, Pricing, Order, OrderItem, Category |
| 1.2 | **Laundry.Application**: DTOs, Validators, Interfaces, Services | 90 menit | ⬜ | FluentValidation, MediatR pattern |
| 1.3 | **Laundry.Infrastructure**: EF Core, Repos, JWT, Argon2, SQLite sync | 90 menit | ⬜ | AppDbContext, migrations, seed data |
| 1.4 | **Laundry.Api**: Minimal APIs, Swagger, Rate limit, CORS, Serilog | 60 menit | ⬜ | Port 5104, health checks |
| 1.5 | **Migrations & Seed**: Initial migration, seed PlatformAdmin + 2 stores | 30 menit | ⬜ | Chingu-clone pricing matrix |
| 1.6 | **API Contracts**: OpenAPI/Swagger complete | 30 menit | ⬜ | All endpoints documented |

**API Endpoints Target:**
```
POST   /api/auth/register          (Customer)
POST   /api/auth/login             (All roles)
POST   /api/auth/refresh
GET    /api/stores                 (Geo-sorted, ?lat=&lng=)
GET    /api/stores/{slug}          (Storefront data)
GET    /api/stores/{slug}/pricing  (Pricing table)
GET    /api/stores/{slug}/outlets  (Outlets for geo)
POST   /api/orders                 (Customer order → WA link)
GET    /api/orders/my              (Customer history)

# StoreAdmin (JWT + STORE_ADMIN + storeId match)
GET    /api/store/orders           (List + filter status)
PATCH  /api/store/orders/{id}/status
POST   /api/store/walkin           (POS walk-in)
GET    /api/store/pricing          (CRUD pricing)
POST   /api/store/pricing
PUT    /api/store/pricing/{id}
DELETE /api/store/pricing/{id}
GET    /api/store/outlets          (CRUD outlets)
POST   /api/store/outlets
PUT    /api/store/outlets/{id}
GET    /api/store/reports/daily
GET    /api/store/reports/monthly
```

**Deliverable:** `dotnet run` → API at `http://localhost:5104/swagger`

---

## 📋 PHASE 2: DESIGN SYSTEM & WEB FOUNDATION (2 jam)

| # | Task | Estimasi | Status | Notes |
|---|------|----------|--------|-------|
| 2.1 | **Next.js 14 PWA** init: `pnpm create next-app@latest web --typescript --tailwind --eslint --app --src-dir` | 15 menit | ⬜ | `frontend/web/` |
| 2.2 | **Chingu Design System** → Tailwind: `tailwind.config.ts` (colors, radius, shadow, font, easing) | 30 menit | ⬜ | Tokens from REA analysis |
| 2.3 | **Font self-host**: Baloo 2 WOFF2 variable → `/public/fonts/`, `@font-face` | 15 menit | ⬜ | No Google Fonts |
| 2.4 | **Layout providers**: AuthProvider, GeoProvider, StoreProvider | 30 menit | ⬜ | Context + hooks |
| 2.5 | **Global TopBar** (clone Chingu): Logo kiri, Connection + Notif bell kanan | 15 menit | ⬜ | Reusable layout |
| 2.6 | **PWA config**: `next-pwa`, manifest, SW, offline fallback | 15 menit | ⬜ | Installable |

**Deliverable:** `pnpm dev` → `http://localhost:3000` with design system ready

---

## 📋 PHASE 3: PLATFORM LANDING & STORE GRID (2 jam)

| # | Task | Estimasi | Status | Notes |
|---|------|----------|--------|-------|
| 3.1 | **`/` Landing Page**: Hero Chingu-style, value props, CTA → `/stores` | 30 menit | ⬜ | Pickup 30min, Express 3jam, QRIS |
| 3.2 | **`/stores` Grid Page**: SSR fetch `/api/stores`, geo-sort, city tabs, distance badge | 45 menit | ⬜ | Haversine distance |
| 3.3 | **Store Card Component**: Logo, Nama, Kota, Jarak, Rating (dummy), CTA | 30 menit | ⬜ | Click → `/store/[slug]` |
| 3.4 | **City Tabs Component**: Filter by city (Bandung, Jakarta, Bekasi, Cimahi, Semarang) | 15 menit | ⬜ | From Chingu data |

**Deliverable:** Platform landing + store grid fully functional

---

## 📋 PHASE 4: STOREFRONT & ORDER FLOW (3 jam)

| # | Task | Estimasi | Status | Notes |
|---|------|----------|--------|-------|
| 4.1 | **`/store/[slug]` Page**: Store hero, outlet list, pricing table (clone Chingu) | 60 menit | ⬜ | Dynamic per store |
| 4.2 | **3-Step Order Form**: Step1 Pelanggan, Step2 Layanan, Step3 Ringkasan | 90 menit | ⬜ | Form validation, state management |
| 4.3 | **WhatsApp Deep Link**: Submit → `wa.me/{storePhone}?text=...` (Chingu format) | 30 menit | ⬜ | Prefilled message |
| 4.4 | **Order Confirmation**: Success screen, WA link, order ID, "Cek dashboard" | 15 menit | ⬜ | Redirect to dashboard |

**Deliverable:** End-to-end customer order flow working

---

## 📋 PHASE 5: CUSTOMER DASHBOARD (1 jam)

| # | Task | Estimasi | Status | Notes |
|---|------|----------|--------|-------|
| 5.1 | **`/dashboard` Page**: Order history, status filter, search | 30 menit | ⬜ | Status: BARU→DIPROSES→SELESAI→DIAMBIL |
| 5.2 | **Order Detail Modal**: Items, harga, catatan, WA admin store | 15 menit | ⬜ | Click order row |
| 5.3 | **Profile Page**: Edit nama, alamat, WhatsApp, logout | 15 menit | ⬜ | Update profile API |

**Deliverable:** Customer dashboard complete

---

## 📋 PHASE 6: WPF STOREADMIN DESKTOP (4 jam)

| # | Task | Estimasi | Status | Notes |
|---|------|----------|--------|-------|
| 6.1 | **WPF MVVM Skeleton**: LoginView, DashboardView, OrdersView, POSView, PricingView, OutletsView, ReportsView | 60 menit | ⬜ | CommunityToolkit.Mvvm, DI |
| 6.2 | **Login & Auth**: JWT token store, refresh, role check, storeId binding | 30 menit | ⬜ | Secure storage |
| 6.3 | **Order Management**: List (filter status), update status flow | 45 menit | ⬜ | Real-time polling/SignalR |
| 6.4 | **POS Walk-in**: Form order, pilih outlet, auto-hitung, bayar tunai/QRIS, cetak thermal | 60 menit | ⬜ | ESC/POS raw print |
| 6.5 | **Pricing CRUD**: Tambah/hapus/edit per outlet (4 tiers) | 30 menit | ⬜ | DataGrid + inline edit |
| 6.6 | **Outlet CRUD**: Tambah/hapus/edit (nama, alamat, lat/lng, jam) | 15 menit | ⬜ | Map picker for lat/lng |
| 6.7 | **Laporan**: Daily/Monthly (omset, order, per layanan), export Excel | 30 menit | ⬜ | ClosedXML/EPPlus |

**Deliverable:** `dotnet run` → WPF app fully functional

---

## 📋 PHASE 7: DEPLOY & FINAL (2 jam)

| # | Task | Estimasi | Status | Notes |
|---|------|----------|--------|-------|
| 7.1 | **Vercel Deploy**: Next.js web, env vars, custom domain | 30 menit | ⬜ | `laundryapp.vercel.app` |
| 7.2 | **Render Deploy**: ASP.NET API, env vars, auto-deploy | 30 menit | ⬜ | `api.laundryapp.onrender.com` |
| 7.3 | **Neon Database**: Create DB, run migrations, seed | 30 menit | ⬜ | Connection string to Render/Vercel |
| 7.4 | **GitHub Actions**: Test CI/CD pipeline, auto-deploy on push | 15 menit | ⬜ | All workflows green |
| 7.5 | **Documentation**: README.md (run, deploy, env), API docs | 15 menit | ⬜ | Update existing README |
| 7.6 | **Smoke Test**: E2E flow (register → order → WPF admin → status update) | 30 menit | ⬜ | Verify production |

**Deliverable:** **Production live** + WPF desktop ready for store owners

---

## 📊 PROGRESS TRACKER

```
PHASE 0: ░░░░░░░░░░  0%  (60 min)
PHASE 1: ░░░░░░░░░░  0%  (360 min)
PHASE 2: ░░░░░░░░░░  0%  (120 min)
PHASE 3: ░░░░░░░░░░  0%  (120 min)
PHASE 4: ░░░░░░░░░░  0%  (180 min)
PHASE 5: ░░░░░░░░░░  0%  (60 min)
PHASE 6: ░░░░░░░░░░  0%  (240 min)
PHASE 7: ░░░░░░░░░░  0%  (120 min)

TOTAL:   ░░░░░░░░░░  0%  (1080 min = 18 jam)
```

---

## 🚀 EXECUTION ORDER (Non-Stop)

```
START
  │
  ├─► PHASE 0 (Foundation) → docker-compose up -d → git push
  │
  ├─► PHASE 1 (Backend) → dotnet build → dotnet test → dotnet run (API)
  │
  ├─► PHASE 2 (Web Foundation) → pnpm install → pnpm dev
  │
  ├─► PHASE 3 (Landing + Grid) → verify /stores works
  │
  ├─► PHASE 4 (Storefront + Order) → verify WA handoff
  │
  ├─► PHASE 5 (Dashboard) → verify customer flow complete
  │
  ├─► PHASE 6 (WPF Desktop) → dotnet build → dotnet run → test POS
  │
  └─► PHASE 7 (Deploy) → Vercel + Render + Neon → Smoke test → DONE
```

---

## ✅ DEFINITION OF DONE (Per Phase)

| Phase | Criteria |
|-------|----------|
| 0 | `docker-compose up -d` healthy, CI passes, repo on GitHub |
| 1 | API at `/swagger`, all endpoints return 200/401 correctly, seed data visible |
| 2 | Web at `localhost:3000`, design tokens match Chingu, PWA installable |
| 3 | `/` and `/stores` render, geo-sort works, city tabs filter |
| 4 | `/store/[slug]` shows pricing, 3-step form submits → WA link opens |
| 5 | `/dashboard` shows orders, status updates reflect API changes |
| 6 | WPF runs, login works, POS prints thermal, pricing CRUD persists |
| 7 | Production URLs live, E2E test passes, README updated |

---

## 🔑 REQUIRED INPUTS (Prepare Before Start)

| Input | Format | Example |
|-------|--------|---------|
| **Domain** | (skip - use Vercel/Render subdomains) | `laundryapp.vercel.app` |
| **WhatsApp Store 1** | `628xxxxxxxxxx` | `6281234567890` |
| **WhatsApp Store 2** | `628xxxxxxxxxx` | `6289876543210` |
| **Google Maps API Key** | Browser + Places + Geocoding | `AIzaSy...` |
| **Outlet CSV (min 5 rows)** | `nama,alamat,kota,lat,lng,jam_buka,jam_tutup` | See template below |

**Outlet CSV Template:**
```csv
nama,alamat,kota,lat,lng,jam_buka,jam_tutup
Kosambi,Jl. Kosambi Raya No. 1,Kosambi,-6.1523,106.7234,07:00,20:00
Cihampelas,Jl. Cihampelas No. 45,Bandung,-6.9012,107.6189,07:00,20:00
Bekasi Barat,Jl. Ahmad Yani No. 12,Bekasi,-6.2383,106.9756,07:00,20:00
Cimahi,Jl. Raya Cimahi No. 88,Cimahi,-6.8721,107.5432,07:00,20:00
Semarang,Jl. Pemuda No. 30,Semarang,-6.9934,110.4201,07:00,20:00
```

---

## 📝 NOTES FOR EXECUTION

1. **No approval gates** - complete each task, commit, move to next
2. **Commit frequently** - atomic commits per task
3. **Test locally first** - `docker-compose`, `dotnet run`, `pnpm dev` all working before deploy
4. **Use existing Laundry.Desktop** - extend, don't rewrite from scratch
5. **Chingu design tokens** - copy exactly from REA analysis (colors, fonts, shadows, easing)
6. **Free tier limits** - Render sleep, Neon storage, Vercel bandwidth - monitor during smoke test

---

**STATUS: READY TO EXECUTE**  
**NEXT ACTION: Start Phase 0.1**