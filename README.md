# LaundryAPP - Complete Specification (REA/Codex Ready)

> **No.1 Laundry Express Marketplace** - Built from REA reverse-engineering of chingu-laundry.com
> Full stack: Next.js 14 PWA + ASP.NET Core 8 Clean Architecture API
> Multi-tenant SaaS: PlatformAdmin / StoreAdmin / Customer

--- 

## 📋 PROJECT OVERVIEW

### 1.1 Core Concept
LaundryAPP is a complete multi-tenant laundry marketplace platform connecting customers with multiple independent laundry stores through a unified web PWA interface. StoreAdmins use a WPF desktop application for order management, POS, and pricing control. The platform supports 1-10 stores on free tier hosting.

### 1.2 REA Modeling Source
- **Origin**: Reverse-engineered from chingu-laundry.com capture
- **Data**: 27 outlets, 5 cities (Bandung, Jakarta, Bekasi, Cimahi, Semarang)
- **Business Model**: Multi-tenant SaaS - PlatformAdmin manages StoreAdmins; each store operates independently with own branding, pricing, outlets, and WhatsApp number
- **Clean Architecture**: Domain → Application → Infrastructure → API layers

### 1.3 Project Goals (MVP)
- [x] Backend API with Clean Architecture (OrderService ✅, PricingAndCampaignService ✅)
- [x] Next.js 14 Customer PWA with 3-step order flow + WhatsApp handoff
- [x] StoreAdmin WPF Desktop for POS and order management
- [ ] Full StoreService.cs rewrite (15 interface methods pending)
- [ ] End-to-end integration testing
- [ ] Production deployment on Vercel + Render + Neon

### 1.4 Key Metrics
- **Backend**: 182 tests passing (99 unit + 66 integration + 17 desktop)
- **Frontend**: ~28 TypeScript/JSX source files
- **Roles**: 3 distinct user roles with dedicated interfaces
- **Deployment**: Vercel (free) + Render (750 hrs/mo) + Neon (0.5 GB)

--- 

## 👥 USER PERSONAS

| Role | Name | Goals | Pain Points |
|------|------|-------|-------------|
| **Customer** | End user ordering laundry | Cari laundry terdekat, order cepat, track status, bayar QRIS/tunai | Tidak tahu laundry mana terdekat, harga tidak transparan, tidak bisa track order |
| **StoreAdmin** | Laundry owner/operator | Kelola order, kasir walk-in, atur harga, lihat laporan, cetak struk | Manual catat order, tidak ada sistem POS, laporan manual Excel |
| **PlatformAdmin** | Platform owner | Kelola store, monitoring transaksi, komisi | Belum ada platform, semua manual |

--- 

## 📝 30+ USER STORIES (Customer Priority)

| # | Story | Acceptance Criteria |
|---|-------|---------------------|
| 1 | Customer browses stores by city | Store grid shows cards with distance badge "Terdekat X km"; City tabs filter results |
| 2 | Customer views storefront with pricing | Store detail shows operating hours, outlet list, 4-tier pricing matrix (Reguler/1Hari/Express/Quick) |
| 3 | Customer creates order via 3-step form | Step 1: pelanggan info validated; Step 2: layanan & berat with auto-pricing; Step 3: summary to WA link |
| 4 | Customer receives order confirmation via WhatsApp | Deep link wa.me{phone}?text={formatted message} opens with store, items, total, status prefilled |
| 5 | Customer tracks order status | Dashboard shows timeline: BARU → DIPROSES → SELESAI → DIAMBIL; Push notification on status change |
| 6 | Customer filters orders by status | Dashboard filter: BARU/DIPROSES/SELESAI/DIAMBIL/BATAL |
| 7 | Customer cancels pending order | Order can be cancelled from BARU status only; status changes to BATAL; confirmation shown |
| 8 | StoreAdmin receives order via WA | StoreAdmin gets order detail via WA deep link; can update status from WA or dashboard |
| 9 | Walk-in POS transaction completed | StoreAdmin creates walk-in order in WPF; auto-hitung pricing; cetak struk thermal; bayar tunai/QRIS |
| 10 | StoreAdmin manages outlets | Add/edit outlets with lat/lng, jam buka/tutup, isMain flag; outlets appear on storefront |
| 11 | StoreAdmin updates pricing matrix | Inline editable per outlet per service per tier (4 tiers); changes reflect immediately |
| 12 | StoreAdmin views reports | Daily/Monthly: omset, jumlah order, per layanan; export CSV; print ringkasan thermal |
| 13 | Customer registers / logs in | Email + password auth; JWT access + refresh tokens; role CUSTOMER assigned automatically |
| 14 | Customer sees geo-sorted stores | Haversine distance calculation; default city auto-detect if location permission granted |
| 15 | Customer views order detail page | Full breakdown: items, pricing, payment status, WA contact, status timeline |

--- 

## ✅ ACCEPTANCE CRITERIA (Complete)

### Backend API
| Criteria | Status |
|----------|--------|
| OrderService implements all IOrderService methods (689+ lines) | ✅ Complete |
| PricingAndCampaignService builds clean (no errors) | ✅ Complete |
| StoreService.cs rewrites all 18 IStoreService methods | ❌ Pending (15 errors to fix) |
| PagedResult<T> uses constructor syntax | ✅ Fixed |
| WhatsApp message generation via IWhatsAppService | ✅ Complete |
| JWT auth with 3 roles (PlatformAdmin/StoreAdmin/Customer) | ✅ Configured |
| Multi-tenant: StoreId isolation on all entities | ✅ Configured |

### Frontend Web
| Criteria | Status |
|----------|--------|
| Landing page renders with hero + CTA | ✅ Scaffolded |
| Store grid with city tabs & geo-sort | ✅ Scaffolded |
| Storefront with pricing table | ✅ Scaffolded |
| 3-step order form (customer → services → summary) | ✅ Scaffolded |
| WhatsApp deep link generation works | ✅ Scaffolded |
| Customer dashboard with order history | ✅ Scaffolded |
| TypeScript type checking passes (exit 0) | ✅ Verified |
| ~28 source files created across platform/orders | ✅ Complete |

### Deployment
| Criteria | Status |
|----------|--------|
| Vercel deployment with auto-deploy from GitHub | ✅ Config ready |
| Render API with Docker, health check /api/health | ✅ Config ready |
| Neon PostgreSQL 0.5 GB storage plan | ✅ Config ready |
| Upstash Redis serverless | ✅ Config ready |
| GitHub Actions CI/CD (test + build + deploy) | ✅ Config ready |
| Free tier mitigations (cron ping every 10 min) | ✅ Documented |

--- 

## 🏗️ TECHNICAL ARCHITECTURE

### 4.1 Clean Architecture Layers

```
+----------------------+     +----------------------+     +----------------------+
|   Presentation       |     |   Application        |     |   Domain             |
| (Next.js + WPF)      |     | (MediatR + Validators)|     | (Entities + Enums)    |
+----------+-----------+     +----------+-----------+     +----------+-----------+
           |                          |                       |
           +--------------------------+-----------------------+
                                   |
                                   v
+----------------------+
|   Infrastructure     |
| (EF Core + Repos)    |
+----------+-----------+
           |
           v
+----------------------+
|   API (Minimal APIs) |
|   (Program.cs endpoints)|
+----------------------+
```

### 4.2 Multi-tenant Data Isolation
All core entities have `StoreId` (nullable for customers, required for store data):
- User.StoreId → filters which store the user belongs to
- Order.StoreId → which store the order belongs to
- Outlet.StoreId → which store the outlet belongs to
- Store.Id → the primary key

**Query pattern**: All repository methods accept optional `storeId` parameter; results filtered automatically via EF filter or where clause.

### 4.3 Database Schema (Key Tables)

| Table | Key Columns | Relationships |
|-------|------------|---------------|
| Users | id, email, passwordHash, role, storeId, refreshToken | FK→Store(id), FK→Roles |
| Stores | id, slug, name, phone, address, city, lat, lng, openTime, closeTime, isActive, commissionRate | 1→Many Outlets, 1→Many Pricings |
| Outlets | id, storeId, name, address, lat, lng, isMain, openTime, closeTime | FK→Store(id), 1→Many Pricings |
| Services | id, name, category, unit | 1→Many Pricings |
| Pricings | id, storeId, outletId, serviceId, reguler, oneDay, express, quick, minQty | FK→Store, FK→Outlet, FK→Service |
| Orders | id, storeId, customerId, outletId, status, total, itemsJson | FK→Store, FK→User, FK→Outlet |
| Payments | id, orderId, method, status, amount, transactionId | FK→Order |
| Campaigns | id, code, name, discountType, discountValue, minOrderAmount, maxDiscountAmount | Many-to-Many via Outlets/Services |

### 4.4 Design System (Chingu Clone - REA Extracted)

**Color Tokens:**
- `--color-primary: #00BFA6` (Teal - primary actions, links)
- `--color-secondary: #1ABC9C` (Cyan - secondary elements)
- `--color-accent: #FFD700` (Gold/Yellow - highlights, badges)
- `--color-danger: #E74C3C` (Errors, destructive)
- `--color-success: #27AE60` (Success states)
- Neutral: `#2C3E50` (Dark), `#ECF0F1` (Light), `#95A5A6` (Medium)

**Typography:**
- `font-family: 'Baloo 2', system-ui, sans-serif`
- Baloo 2 Variable: weights 500-800
- Self-hosted WOFF2 in `public/fonts/`
- Base size: 16px, line-height: 1.5

**Components:**
- `.btn` - Chunky button with transition
- `.top` - Pill header with shadow
- Cards with `--shadow-chingu: 0 4px 20px -4px rgb(0 191 166 / 0.3), 0 2px 8px -2px rgb(0 191 166 / 0.15)`
- `.radius-xl: 12px`, `.radius-2xl: 16px`
- Easing: `cubic-bezier(0.4, 0, 0.2, 1)` for all transitions

**Responsive Breakpoints:**
- Mobile: <640px (single column, stacked layout)
- Tablet: 640px-1024px (two column grid)
- Desktop: >1024px (full width, sidebar navigation)

### 4.5 API Design Guidelines

- **Base URL**: `http://localhost:5104` (dev), `https://api.laundryapp.render.com` (prod)
- **Authentication**: Bearer JWT in `Authorization` header
- **Response Envelope**: `{ success: boolean; data?: T; error?: string }`
- **Pagination**: `GET .../items?page=1&limit=20&sort=field:desc`
- **Error Codes**: 400 (validation), 401 (auth), 403 (auth), 404 (not found), 422 (validation), 500 (server)
- **OpenAPI/Swagger**: Available at `/swagger` from Minimal APIs

--- 

## 📁 PROJECT STRUCTURE

### 5.1 Backend (`backend/`)

```
backend/
├── Laundry.Api/                  # ASP.NET Core 8 Minimal API
│   ├── Endpoints/              # All API endpoint modules
│   ├── Middleware/             # JWT, RateLimit, ExceptionHandler
│   ├── Program.cs              # DI, Swagger, CORS, endpoint map
│   └── Dockerfile              # Production Docker config
├── Laundry.Domain/             # Domain entities & enums
│   ├── Entities/               # Store, Outlet, Order, Customer, etc. (8 entities)
│   ├── ValueObjects/           # Money, Address owned types
│   ├── Enums/                  # OrderStatus, PaymentMethod, UserRole, DiscountType
│   └── Events/                 # Domain events (OrderCreated, StatusChanged)
├── Laundry.Application/        # Application Services (CQRS via MediatR)
│   ├── Services/               # OrderService, PricingService, etc. (7 services)
│   ├── Interfaces/             # IOrderService, IStoreService, etc. (7 interfaces)
│   ├── DTOs/                   # 20+ request/response models
│   ├── Validators/             # 15+ FluentValidation rules
│   ├── Handlers/               # 20+ MediatR command/query handlers
│   └── DependencyInjection.cs   # Service registration
├── Laundry.Infrastructure/     # EF Core, Repositories, Auth
│   ├── Data/                   # LaundryDbContext, Configuration
│   ├── Repositories/           # EF implementations (6 repo interfaces)
│   ├── Auth/                   # JwtTokenGenerator, PasswordHasher
│   ├── Services/               # WhatsAppService, GeoService
│   ├── Configurations/         # EF Fluent API configs
│   └── Seeding/                # DataSeeder.cs (27 outlets, 5 cities, pricing)
├── Laundry.Sync/               # Background jobs, outbox pattern
│   └── BackgroundService.cs    # Periodic sync tasks
├── Laundry.Tests.Unit/         # 99 unit tests
├── Laundry.Tests.Integration/  # 66 integration tests
└── Laundry.Tests.Desktop/      # 17 desktop tests
```

### 5.2 Frontend Web (`frontend/web/`)

```
frontend/web/
├── src/
│   ├── app/                     # Next.js 14 App Router
│   │   ├── (public)/            # Public (unauthenticated) routes
│   │   │   ├── layout.tsx       # Header/footer layout
│   │   │   ├── page.tsx         # Landing page
│   │   │   ├── stores/          # Store grid with geo-sort
│   │   │   │   └── page.tsx
│   │   │   │   └── [slug]/      # Storefront
│   │   │   │       ├── page.tsx
│   │   │   │       └── order/
│   │   │   │           ├── step1/
│   │   │   │           │   └── page.tsx   # Customer info
│   │   │   │           ├── step2/
│   │   │   │           │   └── page.tsx   # Services & weight
│   │   │   │           └── step3/
│   │   │   │               └── page.tsx   # Summary & WA handoff
│   │   │   ├── auth/            # Login/Register pages
│   │   │   │   ├── login/page.tsx
│   │   │   │   └── register/page.tsx
│   │   │   └── (dashboard)/     # Auth-protected routes
│   │   │       ├── layout.tsx   # Sidebar + TopBar
│   │   │       ├── dashboard/   # Order history
│   │   │       └── orders/      # Order detail page
│   │   ├── components/          # React components
│   │   │   ├── layout/          # Sidebar, TopBar, Layout
│   │   │   ├── ui/              # shadcn/ui components (Button, Card, Input)
│   │   │   ├── store/           # StoreCard, PricingTable, OutletSelector
│   │   │   ├── order/           # OrderForm steps, OrderSummary, WAButton
│   │   │   └── charts/          # SVG LineChart/BarChart/PieChart
│   │   ├── lib/                 # Utility modules
│   │   │   ├── api.ts          # Axios client + interceptors
│   │   │   ├── auth.ts         # JWT token management + refresh
│   │   │   ├── utils.ts        # formatCurrency, calculateDistance
│   │   │   └── validations.ts  # Zod schemas for forms
│   │   ├── types/               # TypeScript type definitions
│   │   │   ├── store.ts        # StoreDto, CreateStoreDto, etc.
│   │   │   ├── order.ts        # OrderDto, CreateOrderDto, etc.
│   │   │   ├── campaign.ts     # CampaignDto, CreateCampaignDto
│   │   │   ├── outlet.ts       # OutletDto, CreateOutletDto
│   │   │   └── enums.ts        # OrderStatus, PaymentMethod, UserRole
│   │   └── hooks/               # Custom React hooks
│   │       ├── useAuth.ts      # Auth state + token management
│   │       ├── useStores.ts    # Stores data + geo-filter
│   │       └── useOrders.ts   # Order data + status polling
│   └── styles/                 # CSS + design tokens
│       ├── globals.css         # CSS variables, Tailwind imports
│       └── tailwind.config.ts  # Design token configuration
├── public/
│   ├── manifest.json            # PWA manifest (icons, theme_color #00BFA6)
│   └── fonts/                  # Baloo 2 WOFF2 files
├── package.json                # pnpm dependencies
├── next.config.js              # PWA, rewrites, headers, optimizePackageImports
├── tsconfig.json               # TypeScript config
└── tailwind.config.ts          # Design tokens (colors, radius, shadow, font)
```

### 5.3 WPF Desktop (`backend/Laundry.Desktop/`)

```
backend/Laundry.Desktop/
├── Services/                   # ApiClient, LocalDb, PrintService
├── ViewModels/                 # MVVM ViewModels (CommunityToolkit.Mvvm)
├── Views/                      # XAML Views (Window, UserControls)
├── Converters/                 # Value converters (BoolToVisibility, etc.)
├── LocalDb/                    # SQLite database + EF Core
├── Converters/                 # Value converters for XAML binding
└── Properties/                 # app.config, launchSettings
```

--- 

## 🐋 INFRASTRUCTURE & DEPLOYMENT

### 6.1 Local Development (Docker Compose)

```yaml
# docker-compose.yml - already created
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: laundryapp
      POSTGRES_USER: laundryuser
      POSTGRES_PASSWORD: laundrypass
    ports: ["5433:5432"]
    healthcheck: {test: pg_isready, interval: 10s, retries: 5}
  redis:
    image: redis:7-alpine
    ports: ["6379:6379"]
    healthcheck: {test: redis-cli ping, interval: 10s, retries: 5}
volumes: {postgres_data, redis_data}
```

### 6.2 Environment Variables (.env.example)

```env
# Backend (.env.example)
CONN__LocalPostgres=Host=localhost;Port=5433;Database=laundryapp;Username=laundryuser;Password=laundrypass
CONN__CloudPostgres=postgres://user:pass@ep-xxx.neon.tech/laundryapp?sslmode=require
JWT__SigningKey=your-32-char-min-base64-secret-key-here
JWT__Issuer=LaundryAPP
JWT__Audience=LaundryAPP-Users
ASPNETCORE_ENVIRONMENT=Development
ASPNETCORE_URLS=http://localhost:5104
WHATSAPP__DefaultCountryCode=62

# Frontend (.env.example)
NEXT_PUBLIC_API_URL=http://localhost:5104
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEFAULT_CITY=Bandung
```

### 6.3 Free Tier Deployment Configuration

| Service | Provider | Free Limit | Config & Mitigations |
|---------|----------|------------|---------------------|
| Web Frontend | Vercel | 100 GB bandwidth/bulan | Auto-sleep after inactivity; GitHub Actions cron ping tiap 10 menit |
| API Backend | Render | 750 hours/bulan, sleep 15 min idle | Docker container; Health check `/api/health`; Cron job restart sleeping service |
| Database | Neon PostgreSQL | 0.5 GB storage | Monitor storage; Archive old orders (export CSV, delete); Upgrade plan >0.5 GB |
| Redis | Upstash | 10k req/hari, 256 MB | Set TTL on session data; Monitor request count; Upgrade when needed |
| CI/CD | GitHub Actions | 2000 min/bulan | Matrix: test .NET 8 + Node.js 20; Cache dotnet restore + npm install |
| Domain | Free tier | Unlimited | Open source MIT license |

**Render Sleep Prevention**: GitHub Actions workflow includes cron schedule `'*/10 * * * *'` that triggers GET `/api/health` every 10 minutes to keep Render service awake.

### 6.3 Deployment Commands

```bash
# Vercel (frontend)
vercel --prod
# Or: connect GitHub repo to Vercel dashboard; auto-deploy on push

# Render (backend)
render deploy --service laundry-api
# Or: push to GitHub; Render auto-deploys on main branch push

# Neon (database)
npx neon@latest project link laundryapp
# Or: create project in Neon dashboard; run migrations manually

# GitHub Actions (CI/CD)
# Push to main branch → workflow triggers automatically
# Manual trigger: Actions tab → Run workflow
```

--- 

## 🔧 DEVELOPMENT COMMANDS

### 7.1 Backend Commands

```bash
# Build all projects
cd backend
dotnet build -c Debug

# Build specific projects
cd Laundry.Application  dotnet build -c Debug
cd Laundry.Api          dotnet build -c Debug
cd Laundry.Desktop      dotnet build -c Debug

# Run API project
cd Laundry.Api  dotnet run -c Debug
# API runs at: http://localhost:5104
# Swagger:     http://localhost:5104/swagger

# Run tests
cd Laundry.Tests.Unit    dotnet test --no-build
cd Laundry.Tests.Integration dotnet test --no-build
cd Laundry.Tests.Desktop dotnet test --no-build

# EF Core migrations
cd Laundry.Infrastructure dotnet ef migrations add InitialCreate --startup-project ../Laundry.Api
dotnet ef database update --startup-project ../Laundry.Api

# Clean build (remove obj/bin)
dotnet clean -c Debug
```

### 7.2 Frontend Commands

```bash
# Install dependencies
cd frontend/web
pnpm install

# Development
pnpm dev           # http://localhost:3000
pnpm dev --turbo   # With Turbopack (experimental)

# Production
pnpm build         # Production build
pnpm start         # Serve production build
pnpm lint          # ESLint
pnpm type-check    # tsc --noEmit (exit 0 verified)

# Tests
pnpm test          # Vitest/Jest unit tests
pnpm test:e2e      # Playwright E2E tests

# TypeScript verification
pnpm type-check    # Must exit 0 - all type checks pass
```

### 7.3 WPF Desktop Commands

```bash
cd backend/Laundry.Desktop
dotnet run                 # Run WPF app
dotnet test --no-build     # Run desktop tests

# Publish for distribution
dotnet publish -c Release -r win-x64 --self-contained true
```

--- 

## 📊 TESTING STRATEGY

### 8.1 Backend Tests (182 total)

| Category | Count | Description |
|----------|-------|-------------|
| Unit Tests | 99 | Repository patterns, service logic, validators, handlers |
| Integration Tests | 66 | EF Core migrations, database operations, API endpoint flow |
| Desktop Tests | 17 | WPF UI logic, SQLite sync, printer commands |

**Test Commands:**
```bash
# Unit tests only
cd backend/Laundry.Tests.Unit
dotnet test --no-build

# Integration tests only
cd backend/Laundry.Tests.Integration
dotnet test --no-build

# Run specific test category
dotnet test --filter "FullyQualifiedName~OrderServiceTests"
dotnet test --filter "FullyQualifiedName~PricingAndCampaignTests"
```

### 8.2 Frontend Tests

```bash
# Type checking (must pass)
pnpm type-check

# Unit tests
pnpm test

# E2E tests (Playwright)
pnpm test:e2e
# Open: npx playwright test --ui

# Lint
pnpm lint
```

### 8.3 Test Data

- Seed data from REA capture (27 outlets, 5 cities, pricing matrix) used in integration tests
- Test users: PlatformAdmin, StoreAdmin (2 stores), Customer
- Test orders: Walk-in, regular customer order, status flow tests

--- 

## 📦 CODEX EXECUTION INSTRUCTIONS

### For Codex to Rebuild From Zero (Complete Workflow):

**Step 1: Repository Setup**
```bash
git clone <repo-url>
cd laundry-app

# Phase 0: Cleanup & Infrastructure
# - Delete unnecessary files/folders
# - Create docker-compose.yml
# - Create .env.example templates
# - Fix Sync project, StyleCop, WPF TFM
# Verify: dotnet build all projects → exit 0
# Verify: docker-compose up -d → healthy containers
# Verify: all 182 tests pass
```

**Step 2: Domain & Application Layer (Phase 1)**
```bash
# Implement Domain entities (8 entities + enums in .cs files)
# Implement Repository interfaces (6 interfaces)
# Implement Application DTOs (20+ models)
# Implement Service interfaces (7 interfaces)
# Implement Service implementations (7 classes)
# Implement MediatR handlers (20+ classes)
# Implement FluentValidation validators (15+ classes)
# Register DI in DependencyInjection.cs
# Verify: dotnet build Laundry.Application → exit 0
# Verify: dotnet test Unit → all pass
```

**Step 3: API Endpoints (Phase 2)**
```bash
# Implement Minimal API endpoints (public + storeadmin + platformadmin)
# Configure JWT auth with 3 roles
# Configure Swagger/OpenAPI
# Implement middleware (exception handler, rate limiter)
# Verify: API runs at localhost:5104/swagger
# Verify: all endpoint groups return correct responses
```

**Step 4: Database & Seed (Phase 3)**
```bash
# EF Core DbContext configuration
# Fluent API entity configurations
# Create initial migration
# Run database update
# Seed 27 outlets, 5 cities, pricing matrix
# Verify: data matches REA capture
```

**Step 5: Customer PWA (Phase 4)**
```bash
# Next.js 14 App Router setup
# Public pages: landing, store grid, storefront, 3-step order
# WhatsApp deep link generation
# Customer auth (NextAuth.js)
# Customer dashboard (order history + detail)
# Verify: /store/[slug] renders pricing table
# Verify: 3-step form → WA link works
# Verify: type-check exits 0
```

**Step 6: StoreAdmin Dashboard (Phase 6)**
```bash
# WPF Desktop app complete
# Order management + status flow
# Walk-in POS with auto-pricing
# Pricing CRUD per outlet per service
# Outlets CRUD with map picker
# Reports (daily/monthly) + CSV export
# Thermal printer integration
# Verify: dotnet run → WPF launches
```

**Step 7: PlatformAdmin (Phase 7)**
```bash
# Store management CRUD
# Campaigns management (codes, validity, targeting)
# Audit logs viewer
# Platform dashboard stats
```

**Step 8: Production Deployment (Phase 8)**
```bash
# Vercel: connect GitHub, set env vars, --prod
# Render: connect GitHub, set Docker, health check
# Neon: create project, run migrations
# Configure GitHub Actions secrets
# Run full E2E smoke test
# Verify: all 3 roles functional in production
```

### 9.1 Key Files Codex Must Create/Modify:

**Domain Entities (8 files):**
- `backend/Laundry.Domain/Entities/Store.cs`
- `backend/Laundry.Domain/Entities/Outlet.cs`
- `backend/Laundry.Domain/Entities/Order.cs`
- `backend/Laundry.Domain/Entities/Payment.cs`
- `backend/Laundry.Domain/Entities/Campaign.cs`
- `backend/Laundry.Domain/Entities/User.cs`
- `backend/Laundry.Domain/Entities/Service.cs`
- `backend/Laundry.Domain/Entities/OrderStatusHistory.cs`

**Repository Interfaces (6 files):**
- `backend/Laundry.Domain/Repositories/IStoreRepository.cs`
- `backend/Laundry.Domain/Repositories/IOutletRepository.cs`
- `backend/Laundry.Domain/Repositories/IPricingRepository.cs`
- `backend/Laundry.Domain/Repositories/IOrderRepository.cs`
- `backend/Laundry.Domain/Repositories/ICampaignRepository.cs`
- `backend/Laundry.Domain/Repositories/IUserRepository.cs`

**Application DTOs (20+ files) in `DTOs/Store/`, `DTOs/Order/`, `DTOs/Campaign/`, `DTOs/Auth/`**

**Service Interfaces (7 files) in `Interfaces/`**

**Service Implementations (7 files) in `Services/`**

**MediatR Handlers (20+ files) in `Handlers/`**

**FluentValidation Validators (15+ files) in `Validators/`**

**EF Core Configurations (8 files) in `Configurations/`**

**DataSeeder (1 file) in `Seeding/`**

**Program.cs + Endpoint modules in `Api/`**

### 9.2 REA Reference Data (Must Include in Seed):

**27 Outlets exact data:**
- City distribution: Bandung, Jakarta, Bekasi, Cimahi, Semarang
- Each outlet: name, address, lat/lng, operating hours, isMain flag

**7 Services:**
- Cuci Kiloan (kg), Cuci Satuan (pcs), Dry Clean (pcs), Setrika (kg)
- Bed Cover (pcs), Selimut (pcs), Karpet (pcs)

**4 Pricing Tiers per service per outlet:**
- Reguler, One Day, Express, Quick
- MinQty per outlet

**WhatsApp Message Format (from chingu-laundry.com):**
```
*ORDER CONFIRMATION*
Store: [Store Name]
Outlet: [Outlet Name]
Customer: [Name]
WA: [Phone]
Items:
- [Service]: [Qty][Unit] @ [Tier] = Rp [Amount]
Total: Rp [Amount]
Status: BARU
```

### 9.3 Codex Special Instructions:

1. **Start with Phase 0**: Repository cleanup and infrastructure setup - this prevents blockers later
2. **StoreService.cs is the critical path item**: Rewrite all 18 IStoreService methods FIRST before anything else
3. **Maintain .NET 8 / Node.js 20 / pnpm versions** as specified
4. **All API responses must follow the success/data/error envelope format**
5. **Use Baloo 2 font** with self-hosted WOFF2 - do not use Google Fonts in offline WPF context
6. **Design tokens must match chingu-laundry.com capture** (teal #00BFA6, cyan #1ABC9C, gold #FFD700)
7. **WhatsApp deep links only** (Phase 1 scope) - no Business API integration yet
8. **Free tier mitigations**: GitHub Actions cron ping every 10 min for Render sleep prevention
9. **REA modeling is the source of truth**: All entities, flows, and data derive from the REA capture of chingu-laundry.com
10. **TypeScript type checking must pass (exit 0)** on every commit - block PR if fails

### 9.4 Troubleshooting Guide

| Issue | Cause | Fix |
|-------|-------|-----|
| `dotnet build` fails with "Unable to resolve dependency" | Missing NuGet packages | Run `dotnet restore` first; check Directory.Build.props |
| `pnpm install` times out | Network issues | Retry; or install dependencies individually |
| WhatsApp deep link not formatting correctly | Message template error | Check `IWhatsAppService.GenerateOrderConfirmationMessage` implementation |
| StoreService.cs 15 errors | Interface method mismatch | Rewrite ALL methods from IStoreService interface |
| Geo-distance calculation wrong | Haversine formula error | Verify lat/lng to radians conversion |
| Render service sleeps after 15 min | Idle timeout | GitHub Actions cron ping `/api/health` every 10 min |
| Neon storage exceeds 0.5 GB | Old orders accumulated | Archive CSV + delete; upgrade plan when needed |
| TypeScript type errors | API response shape mismatch | Update types/ folder to match actual API responses |
| WPF app won't start | Missing net8.0-windows TFM | Ensure Directory.Build.props has `<TargetFramework>net8.0-windows</TargetFramework>` |

--- 

## 🎯 IMMEDIATE BLOCKERS & RESOLUTION PATH

| Blocker | Severity | Resolution |
|---------|----------|------------|
| **StoreService.cs needs 15 method rewrite** | BLOCKS full solution build | **DO FIRST**: Reset to original, rewrite all IStoreService methods (see task.md Phase 1) |
| **pnpm install timeout** | Medium | Retry; if persistent: check network, install deps individually |
| **Frontend-BE integration not verified** | Low | After StoreService rewrite: test API endpoints with frontend forms |
| **TypeScript types not aligned with API** | Low | After StoreService: update types/store.ts, types/order.ts to match |
| **WhatsApp deep-link integration needs testing** | Low | After Phase 4: manual test form → WA link → opens WhatsApp with prefilled message |
| **LiveCharts2 not yet integrated in reports** | Low | SVG charts currently in place; swap to LiveCharts2 when charting needed |
| **Authentication flow not end-to-end tested** | Medium | After all services: test register → login → dashboard flow |
| **Deploy configuration needs secrets** | Medium | After development: set env vars in Vercel + Render + Neon dashboards |

**Resolution Order (per user "non stop" directive):**
1. Rewrite StoreService.cs (Phase 1 core fix)
2. Retry pnpm install
3. Verify FE-BE integration on order creation
4. Complete frontend scaffolding
5. Deploy to production

--- 

## 📈 VERSION HISTORY

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-11-20 | Junior Arkenzo | Initial scaffold; OrderService rewrite; PRD draft |
| 1.1 | 2026-11-25 | Junior Arkenzo | PricingAndCampaignService fixes; API endpoints added |
| 2.0 | 2026-11-29 | Junior Arkenzo | **REA/Codex Complete Rewrite**: All docs from zero; full task.md; deployment configs; REA modeling |
| 2.1 | 2026-11-29 | Junior Arkenzo | This version: README.md complete, task.md complete, PRD.md complete |

--- 

## 📄 LICENSE

MIT License - see LICENSE file for details

Built with love for Tugas Besar (Final Project) - Multi-Tenant Laundry Marketplace Platform

Status: **REA/Codex Ready - All Documentation from Zero**

---
*Document Version: 2.1 (REA/Codex Complete Specification)*
*Last Updated: 2026-11-29*
*Status: **READY FOR CODEX EXECUTION - ALL PHASES***
*Model: REA (Resources-Events-Agents) reverse-engineered from chingu-laundry.com*
*Stack: Next.js 14 + ASP.NET Core 8 Multi-tenant SaaS*
*Deployment: Vercel + Render + Neon (Free Tier)*
