# LaundryAPP - Full Web Next.js + .NET API Development Plan

> **Total Estimated Time: 14-16 jam**  
> **Methodology:** Non-stop autonomous execution, user involvement only at final phase  
> **Stack:** Next.js 14 (App Router) + TypeScript + Tailwind + shadcn/ui (Vercel) + ASP.NET Core 8 Clean Architecture (Render) + PostgreSQL (Neon)  
> **Reference:** REA reverse-engineered chingu-laundry.com (27 outlets, 5 cities, pricing matrix, operational flows)

---

## 📋 PHASE 0: REPO CLEANUP & INFRA SETUP (30 menit)

| # | Task | Estimasi | Status |
|---|------|----------|--------|
| 0.1 | Remove empty folders (desktop), build artifacts (bin/obj, .next, node_modules) | 5 min | ✅ DONE |
| 0.2 | Verify `docker-compose.yml`: PostgreSQL 16 + Redis 7 | 5 min | ⬜ |
| 0.3 | Verify `.env.example` + `.env.local` templates (JWT, DB, Redis, Maps) | 5 min | ⬜ |
| 0.4 | Fix Sync project: add `Microsoft.Extensions.Configuration.Abstractions` | 5 min | ⬜ |
| 0.5 | Fix Api project: disable StyleCop analyzers (suppress in csproj) | 5 min | ⬜ |
| 0.6 | Full solution build verification (`dotnet build` clean) | 5 min | ⬜ |

**Deliverable:** `dotnet build` → exit 0, no errors

---

## 📋 PHASE 1: BACKEND CORE - APPLICATION LAYER (3 jam)

| # | Task | Estimasi | Status |
|---|------|----------|--------|
| 1.1 | **DTOs**: Request/Response models for Auth, Store, Order, Pricing, Campaign | 30 min | ⬜ |
| 1.2 | **Validators**: FluentValidation for all DTOs (register, login, order, pricing CRUD) | 30 min | ⬜ |
| 1.3 | **MediatR Handlers**: Commands/Queries for Auth, Store, Order, Pricing, Campaign | 60 min | ⬜ |
| 1.4 | **Interfaces**: IAuthService, IStoreService, IOrderService, IPricingService, ICampaignService | 20 min | ⬜ |
| 1.5 | **Services Implementation**: JwtTokenGenerator, WhatsAppService, PricingCalculator, GeoService | 40 min | ⬜ |
| 1.6 | **Dependency Injection**: Register all handlers, services, validators in Application DI | 10 min | ⬜ |
| 1.7 | **Build & Test**: `dotnet build Laundry.Application` + unit tests | 10 min | ⬜ |

**Key DTOs (from REA chingu-laundry analysis):**
- `RegisterCustomerDto`, `LoginDto`, `AuthResponseDto`
- `StoreDto`, `StoreDetailDto`, `OutletDto`, `PricingTierDto` (Reguler/1Day/Express/Quick)
- `CreateOrderDto` (3-step: CustomerInfo → Items → Payment), `OrderDto`, `OrderItemDto`
- `CampaignDto`, `CreateCampaignDto`
- `PricingRuleDto` (per outlet, per service, per speed tier)

---

## 📋 PHASE 2: BACKEND CORE - API CONTROLLERS & ENDPOINTS (2.5 jam)

| # | Task | Estimasi | Status |
|---|------|----------|--------|
| 2.1 | **AuthController**: POST /auth/register, /auth/login, /auth/refresh, /auth/me | 30 min | ⬜ |
| 2.2 | **StoresController** (Public): GET /stores (geo-sort, city filter), GET /stores/{slug}, GET /stores/{slug}/pricing, GET /stores/{slug}/outlets | 45 min | ⬜ |
| 2.3 | **OrdersController** (Customer): POST /orders, GET /orders/my, GET /orders/{id} | 30 min | ⬜ |
| 2.4 | **StoreAdmin Controllers** (Protected): Orders, Pricing CRUD, Outlets CRUD, Reports | 45 min | ⬜ |
| 2.5 | **PlatformAdmin Controllers**: Stores, Outlets, Campaigns, Audit Logs | 30 min | ⬜ |
| 2.6 | **Middleware**: JWT auth, Role authorization, Rate limiting, Global exception handling | 20 min | ⬜ |
| 2.7 | **Swagger/OpenAPI**: Complete documentation, examples, auth scheme | 10 min | ⬜ |

**API Endpoints (from REA chingu-laundry reverse engineering):**
```
PUBLIC (Customer)
GET    /api/stores                    # Geo-sorted, ?lat=&lng=&city=
GET    /api/stores/{slug}             # Storefront: info, outlets, pricing table
GET    /api/stores/{slug}/pricing     # Pricing matrix (4 tiers × services)
GET    /api/stores/{slug}/outlets     # Outlets for map/pickup
POST   /api/auth/register             # Customer register
POST   /api/auth/login                # Login (all roles)
POST   /api/auth/refresh              # Refresh token
POST   /api/orders                    # Create order → returns WA deep-link
GET    /api/orders/my                 # Customer order history
GET    /api/orders/{id}               # Order detail

STORE_ADMIN (JWT + STORE_ADMIN role + storeId match)
GET    /api/store/orders              # List + filter status
PATCH  /api/store/orders/{id}/status  # Update status (BARU→DIPROSES→SELESAI→DIAMBIL)
POST   /api/store/walkin              # POS walk-in order
GET    /api/store/pricing             # Pricing CRUD
POST   /api/store/pricing
PUT    /api/store/pricing/{id}
DELETE /api/store/pricing/{id}
GET    /api/store/outlets             # Outlet CRUD
POST   /api/store/outlets
PUT    /api/store/outlets/{id}
GET    /api/store/reports/daily       # Omset, order count, per service
GET    /api/store/reports/monthly

PLATFORM_ADMIN (JWT + PLATFORM_ADMIN role)
GET    /api/admin/stores              # All stores management
POST   /api/admin/stores
PUT    /api/admin/stores/{id}
GET    /api/admin/outlets             # All outlets
GET    /api/admin/campaigns           # Campaign CRUD
GET    /api/admin/audit-logs          # Audit trail
```

---

## 📋 PHASE 3: DATABASE MIGRATIONS & SEEDING (1 jam)

| # | Task | Estimasi | Status |
|---|------|----------|--------|
| 3.1 | Create initial EF Core migration (`dotnet ef migrations add InitialCreate`) | 15 min | ⬜ |
| 3.2 | Fix any migration issues (owned types, indexes, constraints) | 20 min | ⬜ |
| 3.3 | Apply migration to local PostgreSQL (`docker-compose up -d` → `dotnet ef database update`) | 10 min | ⬜ |
| 3.4 | Seed data: PlatformAdmin, 2 Stores (Chingu clone), 27 Outlets (5 cities), Services, Pricing matrix | 15 min | ⬜ |

**Seed Data from REA (chingu-laundry.com):**
- **5 Cities**: Bandung, Jakarta, Bekasi, Cimahi, Semarang
- **27 Outlets** with exact addresses, lat/lng, operating hours
- **Services**: Cuci Kiloan, Cuci Satuan, Dry Clean, Setrika, Bed Cover, Selimut, Karpet
- **4 Speed Tiers**: Reguler (besok), 1 Hari, Express (3 jam), Quick (1 jam)
- **Pricing Matrix**: Per kg / per pcs per outlet per tier

---

## 📋 PHASE 4: NEXT.JS FRONTEND - STORE DETAIL & ORDER FLOW (3 jam)

| # | Task | Estimasi | Status |
|---|------|----------|--------|
| 4.1 | **Store Detail Page** `/store/[slug]`: Hero, outlet tabs, pricing table (clone Chingu), service cards | 60 min | ⬜ |
| 4.2 | **3-Step Order Form** (Client-side state): Step1 Customer Info, Step2 Services & Weight/Qty, Step3 Summary & Payment | 90 min | ⬜ |
| 4.3 | **WhatsApp Deep Link Generation**: Format from REA analysis → `wa.me/{phone}?text=...` | 20 min | ⬜ |
| 4.4 | **Order Confirmation**: Success screen with WA button, order ID, tracking link | 10 min | ⬜ |

**REA Reference Points for Store Detail:**
- Pricing table: 4 columns (Reguler, 1 Hari, Express, Quick) × service rows
- Outlet selector with distance, open/close status
- Service cards with estimated hours per tier
- "Order via WhatsApp" CTA → prefilled message

---

## 📋 PHASE 5: NEXT.JS FRONTEND - CUSTOMER DASHBOARD & AUTH (2 jam)

| # | Task | Estimasi | Status |
|---|------|----------|--------|
| 5.1 | **Auth Flow**: Login/Register pages, JWT storage (httpOnly cookie), NextAuth.js credentials provider | 45 min | ⬜ |
| 5.2 | **AuthContext + Protected Routes**: Dashboard, Profile, Order History | 30 min | ⬜ |
| 5.3 | **Customer Dashboard** `/dashboard`: Order history table, status badges, filter, search | 30 min | ⬜ |
| 5.4 | **Order Detail Modal**: Items, pricing breakdown, WA store contact, status timeline | 15 min | ⬜ |

---

## 📋 PHASE 6: STOREADMIN DASHBOARD (Web) (2.5 jam)

| # | Task | Estimasi | Status |
|---|------|----------|--------|
| 6.1 | **StoreAdmin Layout**: Sidebar (Orders, Walk-in, Pricing, Outlets, Reports), TopBar with store switcher | 30 min | ⬜ |
| 6.2 | **Orders Management**: Table with status filter, real-time status update (SignalR polling), detail modal | 45 min | ⬜ |
| 6.3 | **POS Walk-in Form**: Quick order, outlet select, auto-calculate, payment method (Cash/QRIS) | 40 min | ⬜ |
| 6.4 | **Pricing Management**: Inline edit DataGrid per outlet (4 tiers × services), save to API | 30 min | ⬜ |
| 6.5 | **Outlets Management**: CRUD form with map picker (lat/lng), operating hours | 20 min | ⬜ |
| 6.6 | **Reports Dashboard**: Daily/Monthly charts (Revenue, Orders, Per Service), export CSV | 20 min | ⬜ |

---

## 📋 PHASE 7: PLATFORM ADMIN DASHBOARD (Web) (1.5 jam)

| # | Task | Estimasi | Status |
|---|------|----------|--------|
| 7.1 | **PlatformAdmin Layout**: Sidebar (Stores, Outlets, Campaigns, Audit, Settings) | 20 min | ⬜ |
| 7.2 | **Stores Management**: CRUD, assign StoreAdmins, commission settings | 30 min | ⬜ |
| 7.3 | **Campaigns Management**: Create promo codes, validity, usage limits, outlet targeting | 25 min | ⬜ |
| 7.4 | **Audit Logs**: Paginated table, filter by user/action/entity, export | 15 min | ⬜ |

---

## 📋 PHASE 8: DEPLOYMENT & PRODUCTION (2 jam)

| # | Task | Estimasi | Status |
|---|------|----------|--------|
| 8.1 | **Vercel Deploy**: Next.js web, env vars (API_URL, MAPS_KEY), custom domain | 30 min | ⬜ |
| 8.2 | **Render Deploy**: ASP.NET API, env vars (DB, JWT, Redis), auto-deploy from GitHub | 30 min | ⬜ |
| 8.3 | **Neon Database**: Create project, run migrations, seed production data | 20 min | ⬜ |
| 8.4 | **GitHub Actions CI/CD**: Test, build, deploy on push to main | 20 min | ⬜ |
| 8.5 | **Smoke Test E2E**: Register → Browse stores → Order via WA → StoreAdmin updates status → Customer sees update | 20 min | ⬜ |

---

## 📊 PROGRESS TRACKER

```
PHASE 0: ████░░░░░░  40%  (30 min)  ← Cleanup done, infra fixes pending
PHASE 1: ░░░░░░░░░░   0%  (180 min)
PHASE 2: ░░░░░░░░░░   0%  (150 min)
PHASE 3: ░░░░░░░░░░   0%  (60 min)
PHASE 4: ░░░░░░░░░░   0%  (180 min)
PHASE 5: ░░░░░░░░░░   0%  (120 min)
PHASE 6: ░░░░░░░░░░   0%  (150 min)
PHASE 7: ░░░░░░░░░░   0%  (90 min)
PHASE 8: ░░░░░░░░░░   0%  (120 min)

TOTAL:   ░░░░░░░░░░   0%  (~1050 min = 17.5 jam)
```

---

## 🚀 EXECUTION ORDER (Non-Stop Autonomous)

```
START
  │
  ├─► PHASE 0 (Infra Fixes) → dotnet build (clean exit 0)
  │
  ├─► PHASE 1 (Application Layer) → dotnet build + test pass
  │
  ├─► PHASE 2 (API Controllers) → dotnet run → Swagger verified
  │
  ├─► PHASE 3 (Migrations + Seed) → Local DB populated with Chingu data
  │
  ├─► PHASE 4 (Next.js Store Detail + Order Flow) → pnpm dev → WA handoff works
  │
  ├─► PHASE 5 (Customer Auth + Dashboard) → Full customer journey
  │
  ├─► PHASE 6 (StoreAdmin Web Dashboard) → Full admin operations
  │
  ├─► PHASE 7 (PlatformAdmin Dashboard) → Platform management
  │
  └─► PHASE 8 (Deploy + Smoke Test) → PRODUCTION LIVE
```

---

## ✅ DEFINITION OF DONE (Per Phase)

| Phase | Criteria |
|-------|----------|
| 0 | `dotnet build` clean, `docker-compose up -d` healthy |
| 1 | All Application layer code compiles, unit tests pass |
| 2 | API runs at `localhost:5104/swagger`, all endpoints return 200/401 correctly |
| 3 | Local PostgreSQL has 27 outlets, 5 cities, pricing matrix seeded |
| 4 | `/store/[slug]` renders pricing table, 3-step form → WA link opens with prefilled message |
| 5 | Customer can register, login, see order history, view order detail |
| 6 | StoreAdmin can manage orders, POS walk-in, pricing, outlets, view reports |
| 7 | PlatformAdmin can manage stores, campaigns, view audit logs |
| 8 | Production URLs live, E2E test passes, all 3 roles functional |

---

## 🔑 REA REFERENCE DATA (chingu-laundry.com)

**Captured via REA browser scenario:** `ev_5078c0fb5af0ffb21a58e8480935081563fa5c6e59524db259e7c0e0dfc18219`

**Design Tokens (extracted):**
- Primary: `#14939E` (teal), Secondary: `#FFD84D` (yellow), Accent: `#7B5CFF` (purple)
- Font: Baloo 2 Variable (self-hosted WOFF2)
- Shadows: `0 4px 20px -4px rgb(20 147 158 / 0.3), 0 2px 8px -2px rgb(20 147 158 / 0.15)`
- Easing: `cubic-bezier(0.4, 0, 0.2, 1)` (--ease-chingu)
- Border radius: 12px (xl), 16px (2xl)

**Operational Data (27 outlets, 5 cities):**
| City | Outlets | Sample Areas |
|------|---------|--------------|
| Bandung | 8 | Cihampelas, Dago, Setiabudi, Cibiru, Antapani, Buahbatu, Kopo, Ujungberung |
| Jakarta | 6 | Sudirman, Thamrin, Kemang, PIK, Kelapa Gading, Cilandak |
| Bekasi | 5 | Ahmad Yani, Kalimalang, Harapan Indah, Summarecon, Grand Galaxy |
| Cimahi | 4 | Raya Cimahi, Baros, Cihanjuang, Padalarang |
| Semarang | 4 | Pemuda, Simpang Lima, Tembalang, Ungaran |

**Pricing Matrix (per service per outlet per 4 tiers):**
- Services: Cuci Kiloan, Cuci Satuan, Dry Clean, Setrika, Bed Cover, Selimut, Karpet
- Tiers: Reguler (~24h), 1 Hari, Express (3h), Quick (1h)
- Price types: Per kg (kiloan) / Per pcs (satuan/dry clean)

**WhatsApp Message Format (from REA):**
```
Halo {StoreName}, saya ingin order laundry:
Nama: {CustomerName}
No. HP: {Phone}
Alamat: {Address}
Outlet: {OutletName}
Layanan:
- {Service1}: {Weight}kg @ {Tier} = Rp{Price}
- {Service2}: {Qty}pcs @ {Tier} = Rp{Price}
Total: Rp{Total}
Catatan: {Notes}
```

---

## 📝 CLEANUP COMPLETED (Phase 0.1)

- ✅ Removed `/frontend/desktop` (empty)
- ✅ Removed `/frontend/web/.next` (build artifacts)
- ✅ Removed `/frontend/web/node_modules` (will reinstall)
- ✅ Removed `/backend/**/bin` and `/backend/**/obj` (build artifacts)

---

## 🎯 NEXT IMMEDIATE ACTION

**Start Phase 0.4-0.6**: Fix Sync project, disable StyleCop in Api, verify full build passes.

**Then Phase 1**: Build Application layer (DTOs, Validators, MediatR Handlers, Services).
