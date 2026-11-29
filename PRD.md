# LaundryAPP - Product Requirements Document (PRD)

> **Project:** Multi-Tenant Laundry Marketplace Platform  
> **Type:** Tugas Besar (Final Project) - School Project  
> **Timeline:** 18 jam development (2.25 hari)  
> **Team:** Solo Developer  
> **Target:** 1-10 stores, free hosting tier  
> **Architecture:** **FULLWEB** - Next.js 14+ TypeScript PWA (Customer) + ASP.NET Core 8 API (Backend) — No WPF Desktop

---

## 1. Problem Statement

**Current State (Chingu Laundry):**
- Single brand, 27 outlets owned by one company
- WordPress + Elementor + ACF (no API-first)
- Order flow: 3-step form → WhatsApp handoff → manual processing
- No order tracking, no real-time updates, no multi-store support
- Static pricing hardcoded in frontend

**Desired State (LaundryAPP):**
- **Marketplace model**: PlatformAdmin manages multiple independent StoreAdmins
- **Each store**: Own branding, pricing, outlets, WhatsApp number
- **Customers**: Browse stores by location, order via storefront → WhatsApp
- **StoreAdmin**: WPF Desktop app for order management, POS, pricing, reports
- **PlatformAdmin**: Web dashboard for platform oversight (future)

---

## 2. User Personas

| Persona | Goals | Pain Points |
|---------|-------|-------------|
| **Customer** (End User) | Cari laundry terdekat, order cepat, bayar QRIS/tunai, track status | Tidak tahu laundry mana terdekat, harga tidak transparan, tidak bisa track order |
| **StoreAdmin** (Laundry Owner) | Kelola order, kasir walk-in, atur harga, lihat laporan, cetak struk | Manual catat order, tidak ada sistem POS, laporan manual Excel |
| **PlatformAdmin** (Platform Owner) | Kelola store, monitoring transaksi, komisi, analytics | Belum ada platform, semua manual |

---

## 3. Core Features

### 3.1 Customer Web App (Next.js PWA)

| Feature | Description | Priority |
|---------|-------------|----------|
| **Platform Landing (/)** | Hero, value props, CTA to stores, geo-detect | P0 |
| **Store Grid (/stores)** | Geo-sorted store cards, city tabs, distance badge, "Terdekat" | P0 |
| **Storefront (/store/[slug])** | Clone Chingu outlet page: hero, outlet list, pricing table | P0 |
| **3-Step Order Form** | 1) Pelanggan 2) Layanan & Berat 3) Ringkasan → WA link | P0 |
| **WhatsApp Handoff** | Deep link `wa.me/{storePhone}?text=...` dengan format Chingu | P0 |
| **Customer Dashboard** | Order history, status tracking, profile | P0 |
| **Auth** | Register/Login (email + password), JWT, role CUSTOMER | P0 |
| **PWA** | Installable, offline fallback, push notifications | P1 |

### 3.2 StoreAdmin Desktop (WPF .NET 8)

| Feature | Description | Priority |
|---------|-------------|----------|
| **Login** | JWT auth, role STORE_ADMIN, storeId binding | P0 |
| **Order Management** | List orders (filter status), update status flow | P0 |
| **POS Walk-in** | Form order, pilih outlet, auto-hitung pricing, bayar tunai/QRIS, cetak struk thermal | P0 |
| **Pricing CRUD** | Manage Reguler/One Day/Express/Quick per outlet | P0 |
| **Outlet CRUD** | Add/edit outlets (nama, alamat, lat/lng, jam buka) | P0 |
| **Reports** | Daily/Monthly: omset, jumlah order, per layanan, export Excel | P0 |
| **Offline-First** | SQLite local, sync ke API saat online | P1 |
| **Thermal Printer** | ESC/POS raw print 58mm/80mm | P0 |

### 3.3 Backend API (ASP.NET Core 8)

| Feature | Description | Priority |
|---------|-------------|----------|
| **Multi-tenant Auth** | JWT access+refresh, roles: PLATFORM_ADMIN, STORE_ADMIN, CUSTOMER | P0 |
| **Store Management** | CRUD store, outlet, pricing | P0 |
| **Order API** | Create order (customer), list/update (store), walk-in (store) | P0 |
| **Geo Services** | Haversine distance, city filter, nearby outlets | P0 |
| **Reports API** | Aggregated sales data per store | P0 |
| **WhatsApp Helper** | Generate WA deep links with formatted message | P0 |

---

## 4. Technical Requirements

### 4.1 Architecture
```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Next.js PWA   │     │  WPF Desktop    │     │  PlatformAdmin  │
│   (Customer)    │     │  (StoreAdmin)   │     │  (Web - Future) │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 ▼
                    ┌─────────────────────────┐
                    │   ASP.NET Core 8 API    │
                    │   (Multi-tenant, JWT)   │
                    └───────────┬─────────────┘
                                ▼
                    ┌─────────────────────────┐
                    │   PostgreSQL (Neon)     │
                    │   Redis (Upstash)       │
                    └─────────────────────────┘
```

### 4.2 Database Schema (Key Entities)

```sql
-- Users & Roles
User (id, email, passwordHash, role, storeId, createdAt)
Role: PLATFORM_ADMIN | STORE_ADMIN | CUSTOMER

-- Store & Outlets
Store (id, slug, name, logoUrl, phone, address, city, lat, lng, openTime, closeTime, isActive)
Outlet (id, storeId, name, address, lat, lng, isMain)

-- Pricing
Pricing (id, storeId, category, unit, reguler, oneDay, express, quick, minQty)

-- Orders
Order (id, storeId, customerId, outletId, status, total, items, notes, whatsappLink, createdAt)
OrderItem (id, orderId, category, unit, qty, price, subtotal)
OrderStatus: BARU | DIPROSES | SELESAI | DIAMBIL | BATAL
```

### 4.3 Design System (Clone Chingu)
- **Colors**: Teal `#14939E`, Cyan `#7FE0EA`, Yellow `#FFD84D`, Purple `#7B5CE0`
- **Typography**: Baloo 2 Variable (500-800), self-hosted WOFF2
- **Components**: Chunky buttons (`.btn`), Pill header (`.top`), Cards, Shadows, Easing
- **Icons**: Font Awesome via Elementor-style classes

### 4.4 Deployment (Free Tier)
| Service | Provider | Free Limit |
|---------|----------|------------|
| Web Frontend | Vercel | 100 GB bandwidth/bln |
| API Backend | Render | 750 jam/bln, sleep 15 min idle |
| Database | Neon PostgreSQL | 0.5 GB storage |
| Redis | Upstash | 10k req/hari, 256 MB |
| Images | Cloudinary/ImgBB | 25 GB bandwidth |
| CI/CD | GitHub Actions | 2000 min/bln |

---

## 5. User Flows

### 5.1 Customer Order Flow
```
Landing (/) → Allow Location → Stores Grid (/stores)
    → Click Store → Storefront (/store/[slug])
    → Click "Order Sekarang" → Step 1: Pelanggan (nama, alamat, WA, outlet)
    → Step 2: Layanan (jenis, berat/kg, tanggal, jam, "Pickup Sekarang")
    → Step 3: Ringkasan (item, total, catatan) → "Kirim ke WhatsApp"
    → wa.me/{storePhone}?text=... (prefilled) → StoreAdmin terima di WA
    → Customer redirect ke Dashboard → Track status
```

### 5.2 StoreAdmin Walk-in Flow
```
WPF Login → Dashboard → "Transaksi Baru" (POS)
    → Pilih Outlet → Pilih Layanan + Berat → Auto-hitung harga
    → Bayar: Tunai / QRIS → Cetak Struk Thermal
    → Order masuk ke database → Sync ke API
```

---

## 6. Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| **Performance** | API < 200ms p95, Web FCP < 1.5s, WPF startup < 3s |
| **Availability** | 99.5% (free tier acceptable) |
| **Security** | HTTPS everywhere, JWT signed, passwords Argon2, rate limiting |
| **Scalability** | Horizontal API scaling (stateless), read replicas for DB (future) |
| **Offline** | WPF: full offline capability, sync on reconnect |
| **Accessibility** | WCAG 2.1 AA for web, high contrast for WPF |
| **Browser Support** | Chrome 120+, Firefox 120+, Safari 17+, Edge 120+ |

---

## 7. Success Metrics (MVP)

| Metric | Target |
|--------|--------|
| Stores onboarded | 2-5 dummy stores |
| Customer orders (demo) | 10+ test orders |
| Order flow completion | 100% (form → WA → status update) |
| WPF POS transaction | 5+ walk-in test transactions |
| Deploy success | Vercel + Render + Neon all green |
| CI/CD pipeline | All checks pass on push |

---

## 8. Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Render free tier sleep (15 min idle) | Cold start ~30s | GitHub Actions cron ping every 10 min |
| Neon free tier 0.5 GB limit | Storage full | Monitor, archive old orders, upgrade when needed |
| WhatsApp deep link not opening app | User stuck on browser | Fallback: copy message to clipboard, show manual instruction |
| WPF thermal printer compatibility | Print fails | Test with common models (Epson TM-T20, Star TSP100), provide driver guide |
| Geo-location denied by user | No auto-sort | Manual city tabs fallback, "Terdekat" badge hidden |

---

## 9. Out of Scope (Post-MVP)

- PlatformAdmin web dashboard
- Payment gateway integration (Midtrans/Xendit)
- Driver/delivery management app
- Loyalty points & membership tiers
- Multi-language (i18n)
- Advanced analytics & BI
- WhatsApp Business API (template messages)
- Mobile app (React Native/Flutter)
- Franchise/royalty management

---

## 10. Approval & Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Product Owner | Junior Arkenzo | | |
| Lead Developer | Junior Arkenzo | | |
| Stakeholder (Dosen) | | | |

---

*Document Version: 1.0*  
*Last Updated: 2026-11-26*  
*Status: **APPROVED FOR DEVELOPMENT***