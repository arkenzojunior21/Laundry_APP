# LaundryAPP - Product Requirements Document (PRD)

> **No.1 Laundry Express Marketplace** - REA reverse-engineered from chingu-laundry.com (27 outlets, 5 cities, pricing matrix, operational flows). Full stack: Next.js 14 PWA + ASP.NET Core 8 Clean Architecture API. Multi-tenant SaaS: PlatformAdmin / StoreAdmin / Customer.

## 1. Project Vision & Scope

### 1.1 Objective
Build a complete multi-tenant laundry marketplace platform that connects customers with multiple independent laundry stores through a unified web PWA interface, while providing StoreAdmins with a WPF desktop application for order management, POS, and pricing control. The platform must support 1-10 stores on free tier hosting.

### 1.2 Core Philosophy (REA-Driven)
- **Entity-Relationship-First**: All flows derive from REA (Resources-Events-Agents) modeling of laundry operations
- **Marketplace Model**: PlatformAdmin manages multiple StoreAdmins; each store operates independently with own branding, pricing, outlets, and WhatsApp number
- **API-First**: Headless API + custom database (no WordPress). All UI consumes the API.
- **Free Tier Focus**: Vercel (Web), Render (API), Neon (DB) - all free tier with appropriate limitations and mitigations

### 1.3 Out of Scope (Post-MVP)
- PlatformAdmin web dashboard (Phase 5+)
- Payment gateway integration (Midtrans/Xendit)
- Driver/delivery management app
- Loyalty points & membership tiers
- Multi-language (i18n)
- Advanced analytics & BI
- WhatsApp Business API (template messages)
- Mobile app (React Native/Flutter)
- Franchise/royalty management

## 2. User Personas

### 2.1 Customer (End User)
- **Goals**: Cari laundry terdekat, order cepat, bayar QRIS/tunai, track status
- **Pain Points**: Tidak tahu laundry mana terdekat, harga tidak transparan, tidak bisa track order, no real-time updates
- **Behaviors**: Browse stores by location, compare pricing, place 3-step orders, receive WhatsApp handoff, track order status via dashboard

### 2.2 StoreAdmin (Laundry Owner/Operator)
- **Goals**: Kelola order, kasir walk-in, atur harga, lihat laporan, cetak struk
- **Pain Points**: Manual catat order, tidak ada sistem POS, laporan manual Excel, no overview of multiple outlets
- **Behaviors**: Login to WPF desktop, manage orders (status flow), set pricing per category/unit, manage outlets, generate WhatsApp deep links, view daily/monthly reports, thermal printer receipts

### 2.3 PlatformAdmin (Platform Owner)
- **Goals**: Kelola store, monitoring transaksi, komisi, analytics
- **Pain Points**: Belum ada platform, semua manual, no overview of platform-wide metrics
- **Behaviors** (Phase 5+): Oversee all stores, view platform analytics, manage platform-level settings, view audit logs (future feature)

## 3. Core Features

### 3.1 Customer Web App (Next.js 14 PWA)

| Feature | Description | Priority |
|---------|-------------|----------|
| Platform Landing (/) | Hero value props, CTA to stores, geo-detect otomatis | P0 |
| Store Grid (/stores) | Geo-sorted store cards, city tabs, distance badge "Terdekat" | P0 |
| Storefront (/store/[slug]) | Outlet list, pricing table, operating hours, WA contact button | P0 |
| 3-Step Order Form | 1) Pelanggan (nama, alamat, WA, outlet) 2) Layanan & Berat/Qty 3) Ringkasan & Pembayaran to WA link | P0 |
| WhatsApp Handoff | Deep link wa.me/{storePhone}?text=... dengan format terstruktur otomatis | P0 |
| Customer Dashboard | Order history, status tracking, profile management | P0 |
| Auth | Register/Login (email + password), JWT, role CUSTOMER | P0 |
| PWA | Installable, offline fallback, push notifications (future) | P1 |

### 3.2 StoreAdmin Desktop (WPF .NET 8)

| Feature | Description | Priority |
|---------|-------------|----------|
| Login | JWT auth, role STORE_ADMIN, storeId binding | P0 |
| Order Management | List orders (filter status BARU/DIPROSES/SELESAI/DIAMBIL/BATAL), update status flow | P0 |
| POS Walk-in | Form order, pilih outlet, auto-hitung pricing per kategori+berat, bayar tunai/QRIS, cetak struk thermal | P0 |
| Pricing CRUD | Manage Reguler/One Day/Express/Quick per outlet per kategori | P0 |
| Outlet CRUD | Add/edit outlets (nama, alamat, lat/lng, jam buka/tutup, isMain) | P0 |
| Reports | Daily/Monthly: omset, jumlah order, per layanan, export ke CSV | P0 |
| Offline-First | SQLite local database, sync ke API saat online | P1 |
| Thermal Printer | ESC/POS raw print 58mm/80mm, struk otomatis | P0 |

### 3.3 Backend API (ASP.NET Core 8 Minimal API)

| Feature | Description | Priority |
|---------|-------------|----------|
| Multi-tenant Auth | JWT access+refresh tokens, roles: PLATFORM_ADMIN, STORE_ADMIN, CUSTOMER | P0 |
| Store Management | CRUD store, outlet, pricing (per store) | P0 |
| Order API | Create order (customer), list/update (store), walk-in (store) | P0 |
| Geo Services | Haversine distance calculation, city filter, nearby outlets | P0 |
| Reports API | Aggregated sales data per store, per service, per time range | P0 |
| WhatsApp Helper | Generate WA deep links with formatted, structured message | P0 |

**Key API Endpoints:**

**Public (Customer):**
```
GET /api/stores                    # Geo-sorted: ?lat=&lng=&city=
GET /api/stores/{slug}             # Storefront: info, outlets, pricing table
GET /api/stores/{slug}/pricing     # Pricing matrix per category
GET /api/stores/{slug}/outlets     # Outlets for map/pickup
POST /api/auth/register            # Customer register
POST /api/auth/login               # Login (JWT)
POST /api/auth/refresh             # Refresh token
POST /api/orders                   # Create order to returns WA deep-link
GET /api/orders/my                 # Customer order history
GET /api/orders/{id}               # Order detail
```

**StoreAdmin (JWT + STORE_ADMIN + storeId match):**
```
GET /api/store/orders              # List + filter status
PATCH /api/store/orders/{id}/status  # Update status flow
POST /api/store/walkin             # POS walk-in order
GET /api/store/pricing             # Pricing CRUD
POST /api/store/pricing            # Create pricing
PUT /api/store/pricing/{id}        # Update pricing
DELETE /api/store/pricing/{id}     # Delete pricing
GET /api/store/outlets             # Outlet CRUD
POST /api/store/outlets            # Create outlet
PUT /api/store/outlets/{id}        # Update outlet
DELETE /api/store/outlets/{id}     # Delete outlet
GET /api/store/reports/daily       # Omset, order count, per service
GET /api/store/reports/monthly
```

**PlatformAdmin (JWT + PLATFORM_ADMIN):**
```
GET /api/admin/stores              # All stores management
POST /api/admin/stores
PUT /api/admin/stores/{id}
GET /api/admin/outlets             # All outlets
GET /api/admin/campaigns           # Campaign CRUD (Phase 4+)
GET /api/admin/audit-logs          # Audit trail (Phase 5+)
GET /api/admin/dashboard/stats     # Platform stats (Phase 5+)
```

### 3.3.1 Order Status Flow
```
BARU -> DIPROSES -> SELESAI -> DIAMBIL
    -> BATAL (can be set from any status by StoreAdmin)
```

### 3.3.2 Pricing Matrix Structure
Per store, per outlet, per service category:
- Reguler (per kg or per item)
- One Day (express, premium pricing)
- Express (same-day delivery)
- Quick (fastest, highest price)
- minQty (minimum order quantity)
- unit (kg, per item, per liter, etc.)

### 3.4 Shared Features (Customer + StoreAdmin)
- **WhatsApp Integration**: Generate deep links with preformatted order summary
- **Geo-services**: Distance calculation, city-based filtering
- **JWT Authentication**: Access + refresh token pattern
- **Role-Based Access**: Three distinct role levels

## 4. Technical Requirements

### 4.1 Architecture

```
+-----------------+     +-----------------+     +-----------------+
|   Next.js PWA   |     |  WPF Desktop    |     |  Platform Admin |
|   (Customer)    |     |  (StoreAdmin)   |     |  (Web - Future) |
+--------+--------+     +--------+--------+     +--------+--------+
         |                       |                       |
         +-----------------------+-----------------------+
                                 |
                                 v
                    +-------------------------+
                    |   ASP.NET Core 8 API    |
                    |   (Multi-tenant, JWT)   |
                    +------------+------------+
                                 |
                                 v
                    +-------------------------+
                    |   PostgreSQL (Neon)     |
                    |   Redis (Upstash)       |
                    +-------------------------+
```

### 4.2 Database Schema (Key Entities)

```sql
-- Users & Roles
User (id, email, passwordHash, role, storeId, createdAt, refreshToken)
Role: PLATFORM_ADMIN | STORE_ADMIN | CUSTOMER

-- Store & Outlets
Store (id, slug, name, logoUrl, phone, address, city, lat, lng, openTime, closeTime, isActive, commissionRate)
Outlet (id, storeId, name, address, lat, lng, isMain, openTime, closeTime)

-- Pricing
Pricing (id, storeId, outletId, category, unit, reguler, oneDay, express, quick, minQty)

-- Orders
Order (id, storeId, customerId, outletId, status, total, items JSON, notes, whatsappLink, createdAt, completedAt, cancelledAt)
OrderStatus: BARU | DIPROSES | SELESAI | DIAMBIL | BATAL
OrderItem (id, orderId, category, unit, qty, price, subtotal)

-- Payments
Payment (id, orderId, method, status, amount, transactionId, providerRef, createdAt)
PaymentMethod: CASH | QRIS | TRANSFER
PaymentStatus: PENDING | PAID | FAILED | REFUNDED

-- Settings
SystemSetting (key, value, updatedAt)
```

### 4.3 Design System (REA-Extracted Chingu Clone)

**Color Tokens:**
- --color-primary: #00BFA6 (Teal - primary actions, links)
- --color-secondary: #1ABC9C (Cyan - secondary elements)
- --color-accent: #FFD700 (Gold/Yellow - highlights, badges)
- --color-danger: #E74C3C (Errors, destructive)
- --color-success: #27AE60 (Success states)
- Neutral: #2C3E50 (Dark), #ECF0F1 (Light), #95A5A6 (Medium)

**Typography:**
- font-family: 'Baloo 2', system-ui
- Baloo 2 Variable: weights 500-800
- Self-hosted WOFF2 in public/fonts/
- Base size: 16px, line-height: 1.5

**Components:**
- .btn - Chunky button with transition
- .top - Pill header with shadow
- Cards with --shadow-chingu: 0 4px 20px -4px rgb(0 191 166 / 0.3), 0 2px 8px -2px rgb(0 191 166 / 0.15)
- .radius-xl: 12px, .radius-2xl: 16px
- Easing: cubic-bezier(0.4, 0, 0.2, 1) for all transitions

**Responsive Breakpoints:**
- Mobile: <640px (single column, stacked layout)
- Tablet: 640px-1024px (two column grid)
- Desktop: >1024px (full width, sidebar navigation)

### 4.4 Deployment (Free Tier Configuration)

| Service | Provider | Free Limit | Config & Mitigations |
|---------|----------|------------|---------------------|
| Web Frontend | Vercel | 100 GB bandwidth/bulan | Auto-sleep after inactivity, GitHub Actions cron ping every 10 min, Domain: laundryapp.vercel.app |
| API Backend | Render | 750 hours/bulan, sleep 15 min idle | Docker container, Health check endpoint: /api/health, Cron job to restart sleeping service, Domain: api.laundryapp.render.com |
| Database | Neon PostgreSQL | 0.5 GB storage | Monitor storage usage, Archive old orders (export CSV, delete), Upgrade plan when >0.5 GB, Connection: postgres://ep...neon.tech/laundryapp |
| Redis | Upstash | 10k req/hari, 256 MB | Set TTL on session data, Monitor request count, Upgrade when needed, Used for: refresh token caching, order locking |
| Images | Cloudinary/ImgBB | 25 GB bandwidth | Optimize all images (WebP format), Use responsive images (srcset), Cloudinary free tier sufficient for icons/logos |
| CI/CD | GitHub Actions | 2000 min/bulan | Matrix strategy: test .NET 8 + Node.js 20, Cache: dotnet restore, npm install, Workflow: test to build to deploy on push, Additional: cron ping for Render sleep prevention |

### 4.5 API Design Guidelines

- **Base URL**: http://localhost:5104 (dev), https://api.laundryapp.render.com (prod)
- **Authentication**: Bearer JWT in Authorization header
- **Response Format**: JSON with success, data, error fields (consistent envelope)
- **Pagination**: GET .../items?page=1&limit=20&sort=field:desc
- **Error Codes**: 400 (validation), 401 (auth), 403 (authorization), 404 (not found), 422 (validation errors), 500 (server)
- **OpenAPI/Swagger**: Generate from Minimal APIs endpoints, available at /swagger

## 5. User Flows

### 5.1 Customer Order Flow (Complete)

1. Landing (/)
   - Allow location permission
   - Show hero value props
   - CTA: "Temui Laundry Terdekat"

2. Stores Grid (/stores)
   - City tabs: Semua / Jakarta / Bandung / dsb
   - Store cards with distance badge "Terdekat X km"
   - Click store card to navigate to storefront

3. Storefront (/store/[slug])
   - Hero section: store name, logo, phone, rating
   - Operating hours: Buka - Tutup
   - Outlet list: mapped outlets with addresses
   - Pricing table: per kategori + satuan
   - CTA: "Order Sekarang"

4. Step 1: Pelanggan
   - Form: nama lengkap, alamat lengkap, nomor WA, outlet pilih
   - Validasi: WA format Indonesia (628..., minimal 10 digit)
   - Select outlet from stored list

5. Step 2: Layanan & Berat/Qty
   - Layanan list: Reguler / One Day / Express / Quick
   - Per kategori: harga per kg/per item sudah terisi dari pricing matrix
   - Berat: input numeric, minimal 0.5kg, maksimal 10kg (atau per item count)
   - Tanggal & Jam: "Sekarang" / "Jadwal"
   - Auto-hitung subtotal berdasarkan pricing

6. Step 3: Ringkasan & Pembayaran
   - Ringkasan order: item, qty, total, catatan khusus
   - Total kalkulasi: subtotal + ongkos kirim (jika ada) - diskon (jika ada)
   - Metode pembayaran: Tunai / QRIS / Transfer
   - Tombol: "Kirim ke WhatsApp"

7. WhatsApp Handoff
   - Generate: wa.me/{storePhone}?text=...
   - Format pesan otomatis:
     *ORDER CONFIRMATION*
     Store: [Store Name]
     Outlet: [Outlet Name]
     Customer: [Name]
     WA: [Phone]
     Items: [List]
     Total: [Amount]
     Status: BARU
   - Customer dikirim ke WA to StoreAdmin terima
   - Customer redirect ke Dashboard to Track status

8. Customer Dashboard
   - Order history dengan status per order
   - Detail order dengan timeline
   - Fungsi: "Batal order" (jika BELUM DIPROSES)

### 5.2 StoreAdmin Walk-in Flow (WPF Desktop)

1. WPF Login
   - JWT auth dengan role STORE_ADMIN
   - StoreId terbind otomatis dari token
   - Dashboard refresh sesuai store

2. Dashboard
   - Ringkasan hari ini: total order, omset, order menunggu
   - Order list terbaru dengan badge status
   - Quick action: "Transaksi Baru" (POS)

3. POS Walk-in Transaction
   - Quick action to "Transaksi Baru"
   - Pilih Outlet (dari outlet store ini)
   - Pilih Layanan: Reguler / One Day / Express / Quick
   - Input Berat (kg) atau Qty (per item)
   - Sistem auto-hitung harga berdasarkan pricing matrix
   - Tampilkan total + uang kembalian

4. Pembayaran
   - Metode: Tunai / QRIS / Transfer
   - Masukkan uang pelanggan
   - Hitung kembalian
   - Cetak struk thermal otomatis

5. Order Simpan & Sync
   - Order disimpan ke database lokal SQLite
   - Sync ke API server (background)
   - Status order: BARU (default)

6. Reports
   - Filter: Hari ini / Minggu ini / Bulan ini
   - Metrik: Omset, jumlah order, per layanan
   - Export: CSV format untuk Excel
   - Print ringkasan ke thermal printer

### 5.3 PlatformAdmin Flow (Phase 5+)

1. Platform Dashboard
   - Ringkasan platform: total store, total order, total omset
   - Grafik tren order per minggu
   - Daftar store dengan status tiap store

2. Store Management
   - Tambah store baru (slug, nama, komisi)
   - Edit store detail
   - Non-aktifkan store

3. Analytics
   - Grafik order per store
   - Grafik omset per periode
   - Pelanggan returning (jika ada data)
   - Layanan populer

## 6. Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| Performance | API < 200ms p95, Web FCP < 1.5s, WPF startup < 3s |
| Availability | 99.5% (free tier acceptable dengan mitigations) |
| Security | HTTPS everywhere, JWT signed dengan HS256, passwords Argon2, rate limiting 100req/15menit |
| Scalability | Horizontal API scaling (stateless), read replicas for DB (future) |
| Offline | WPF: full offline capability dengan SQLite sync on reconnect |
| Accessibility | WCAG 2.1 AA for web, high contrast for WPF |
| Browser Support | Chrome 120+, Firefox 120+, Safari 17+, Edge 120+ |
| WPF Platform | .NET 8, CommunityToolkit.Mvvm, SQLite EF Core, ESC/POS printer support |

## 7. Success Metrics (MVP)

| Metric | Target |
|--------|--------|
| Stores onboarding | 2-5 dummy stores dengan data sampel |
| Customer orders (demo) | 10+ test orders melalui alur lengkap |
| Order flow completion | 100% (form to WA to status update) |
| WPF POS transaction | 5+ walk-in test transactions dengan thermal printer |
| Deploy success | Vercel + Render + Neon all green (no critical errors) |
| CI/CD pipeline | All checks pass on setiap push ke main |
| PWA install rate | Minimal 20% pengunjung menginstall PWA |
| Avg order value | Target sesuai pricing matrix per store |

## 8. Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Render free tier sleep (15 min idle) | Cold start ~30s, user experience terganggu | GitHub Actions cron ping tiap 10 menit untuk memicu request ke /api/health |
| Neon free tier 0.5 GB limit | Storage penuh, error koneksi | Monitor storage usage setiap hari, archive old orders (export CSV ke lokal, delete dari DB), upgrade plan saat >0.5 GB |
| WhatsApp deep link not opening app | User stuck di browser, kebingungan | Fallback: copy message ke clipboard, tampilkan instruksi manual: "Copy nomor ini dan kirim ke WA manually" |
| WPF thermal printer compatibility | Print gagal di terminal print | Test dengan model umum (Epson TM-T20, Star TSP100), menyediakan driver guide, fallback: print ke file PDF |
| Geo-location denied by user | Tidak ada otomatis sorting | Manual city tabs fallback, "Terdekat" badge disembunyikan, tunjukkan daftar store secara alphabetikal |
| Render free tier hours limit | Service mati setelah 750 hours/bulan | Track hours penggunaan, schedule restart, pertimbangkan upgrade ke pay-per-use |
| CI/CD timeout | Build/generate melebihi batas 2000 min/bulan | Optimisasi build cache, gunakan incremental builds, batas waktu per job |

## 9. Out of Scope (Post-MVP)

- PlatformAdmin web dashboard (fitur Phase 5+)
- Payment gateway integration (Midtrans/Xendit)
- Driver/delivery management app
- Loyalty points & membership tiers
- Multi-language (i18n) - dukungan Bahasa Indonesia standar saja
- Advanced analytics & BI
- WhatsApp Business API (template messages) - hanya deep link hand-off
- Mobile app (React Native/Flutter) - PWA sudah cukup
- Franchise/royalty management
- Multi-currency
- Real-time messaging (gunakan WhatsApp saja, tidak ada socket/long-polling)

## 10. Approval & Sign-off

| Role | Name | Date | Status |
|------|------|------|--------|
| Product Owner | Junior Arkenzo | 2026-11-29 | APPROVED |
| Lead Developer | Junior Arkenzo | 2026-11-29 | APPROVED |
| Stakeholder (Dosen) | - | - | PENDING REVIEW |

---

*Document Version: 2.0 (REA-Revised)*
*Last Updated: 2026-11-29*
*Status: **APPROVED FOR DEVELOPMENT - PHASE 1 COMPLETE***
*Model: REA (Resources-Events-Agents) reverse-engineered from chingu-laundry.com*
*Stack: Next.js 14 + ASP.NET Core 8 Multi-tenant SaaS*
