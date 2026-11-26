# LaundryAPP - Multi-Tenant Laundry Marketplace Platform

> **No.1 Laundry Express Marketplace** - Clone Chingu Laundry frontend style, built with Next.js PWA & WPF Desktop, multi-store SaaS architecture.

## 🚀 Features

### For Customers (Next.js PWA)
- **Platform Landing** - Geo-sorted store grid with "Terdekat" badge
- **Storefront** - Clone Chingu outlet page (pricing, outlet list, maps)
- **3-Step Order Flow** - Pelanggan → Layanan → Ringkasan → WhatsApp handoff
- **Customer Dashboard** - Order history, status tracking, profile management
- **PWA Installable** - Offline-capable, push notifications

### For StoreAdmin (WPF Desktop)
- **Order Management** - Real-time status update (Baru → Diproses → Selesai → Diambil)
- **POS Walk-in** - Thermal printer, QRIS/tunai payment, automatic pricing
- **Pricing CRUD** - Reguler/One Day/Express/Quick per outlet
- **Outlet Management** - Add/edit outlets with geo-coordinates
- **Reports** - Daily/monthly sales analytics, export Excel
- **Offline-First** - SQLite sync when online

### For PlatformAdmin (Web Dashboard)
- Store management, user roles, commission tracking (future)

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend (Web)** | Next.js 14 PWA, TypeScript, Tailwind CSS, Chingu Design System |
| **Frontend (Desktop)** | WPF .NET 8, MVVM, CommunityToolkit.Mvvm, SQLite, ESC/POS Thermal |
| **Backend** | ASP.NET Core 8, Minimal APIs, EF Core 8, PostgreSQL, Redis |
| **Auth** | JWT (access + refresh), Role-based access control |
| **Database** | PostgreSQL (primary), SQLite (WPF offline sync) |
| **Infrastructure** | Docker (local), Vercel (web), Render (API), Neon (DB) |
| **CI/CD** | GitHub Actions, automated deploy |

## 📁 Project Structure

```
laundry-app/
├── backend/
│   ├── Laundry.Api/              # ASP.NET Core 8 API
│   ├── Laundry.Domain/           # Domain entities & enums
│   ├── Laundry.Application/      # Services & DTOs
│   ├── Laundry.Infrastructure/   # EF Core, Repositories, Auth
│   └── Laundry.Sync/             # Background jobs & sync
├── frontend/
│   ├── web/                     # Next.js 14 PWA
│   │   ├── src/
│   │   │   ├── app/             # Next.js 13+ App Router
│   │   │   │   ├── (platform)/ # Landing, stores, storefront
│   │   │   │   ├── (auth)/     # Login, register
│   │   │   │   ├── (customer)/ # Dashboard, history
│   │   │   │   └── globals.css
│   │   │   ├── components/     # Reusable UI components
│   │   │   └── lib/            # Utils, constants, API client
│   │   ├── public/             # Static assets (fonts, images)
│   │   ├── tailwind.config.ts  # Chingu design tokens
│   │   └── next.config.js      # PWA config
│   └── desktop/                 # WPF .NET 8 (Laundry.Desktop)
│       ├── ViewModels/         # MVVM ViewModels
│       ├── Views/              # XAML Views
│       ├── Services/           # ApiClient, LocalDb, PrintService
│       └── Converters/         # Value converters
├── docker-compose.yml           # PostgreSQL + Redis
├── .env.example                # Environment variables
├── .github/workflows/          # CI/CD pipelines
└── README.md                   # This file
```

## 🚀 Quick Start

### Prerequisites
- .NET 8 SDK
- Node.js 18+
- Docker & Docker Compose
- GitHub account

### 1. Clone & Setup
```bash
git clone https://github.com/your-username/laundry-app.git
cd laundry-app
cp .env.example .env.local
```

### 2. Start Backend (Local)
```bash
# Start PostgreSQL + Redis
docker-compose up -d

# Run API
cd backend/Laundry.Api
dotnet run

# API: http://localhost:5104
# Swagger: http://localhost:5104/swagger
```

### 3. Start Frontend (Web)
```bash
cd frontend/web
pnpm install
pnpm dev

# Web: http://localhost:3000
```

### 4. Start Desktop (WPF)
```bash
cd frontend/desktop/Laundry.Desktop
dotnet run
```

## 🔑 Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=yourpassword
DB_NAME=laundryapp

# Connection string (alternative to individual vars)
# DATABASE_URL=postgresql://postgres:postgres@localhost:5432/laundryapp

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-32-chars-min
JWT_ISSUER=laundry-app
JWT_AUDIENCE=laundry-app

# WhatsApp (StoreAdmin numbers)
WHATSAPP_STORE1=6281234567890
WHATSAPP_STORE2=6289876543210

# Google Maps (optional)
GOOGLE_MAPS_API_KEY=your-maps-api-key
```

## 🌐 Deploy

### Web Frontend (Vercel)
1. Push to GitHub
2. Connect repo to Vercel
3. Set environment variables
4. Deploy automatically on push

### API Backend (Render)
1. Push to GitHub
2. Connect repo to Render
3. Set environment variables
4. Deploy automatically on push

### Database (Neon)
1. Create Neon PostgreSQL database
2. Run migrations:
   ```bash
   cd backend/Laundry.Api
   dotnet ef database update
   ```

## 📊 API Endpoints

### Public
- `POST /api/auth/register` - Customer register
- `POST /api/auth/login` - Login (all roles)
- `GET /api/stores` - Geo-sorted store list
- `GET /api/stores/{slug}` - Storefront data
- `GET /api/stores/{slug}/pricing` - Pricing table
- `POST /api/orders` - Create order → return WhatsApp link

### StoreAdmin (JWT + STORE_ADMIN role)
- `GET /api/store/orders` - List orders (filter status)
- `PATCH /api/store/orders/{id}/status` - Update order status
- `POST /api/store/walkin` - POS walk-in order
- `GET /api/store/pricing` - CRUD pricing
- `GET /api/store/outlets` - CRUD outlets
- `GET /api/store/reports/daily` - Daily reports

## 🎨 Design System

Cloned from **Chingu Laundry**:
- Colors: Teal (`#14939E`), Cyan (`#7FE0EA`), Yellow (`#FFD84D`), Purple (`#7B5CE0`)
- Typography: Baloo 2 (variable 500-800)
- Components: Chunky buttons, pill-shaped header, shadows, animations
- Icons: Font Awesome (via Elementor-style classes)

## 📱 PWA Features

- Service worker for offline support
- Web app manifest for installability
- Push notifications for order updates
- Geolocation for store sorting

## 🔧 Development

### Backend
```bash
cd backend/Laundry.Api
dotnet watch run          # Auto-reload on changes
dotnet ef migrations add NewFeature
dotnet ef database update
```

### Frontend
```bash
cd frontend/web
pnpm dev                  # http://localhost:3000
pnpm build                # Production build
pnpm start                # Serve production build
```

### Desktop
```bash
cd frontend/desktop/Laundry.Desktop
dotnet build
dotnet run
```

## 🧪 Testing

```bash
# Backend tests
cd backend/Laundry.Api.Tests
dotnet test

# Frontend tests
cd frontend/web
pnpm test

# E2E tests (Playwright)
cd frontend/web
pnpm test:e2e
```

## 📈 Monitoring

- Health check: `GET /api/health`
- Swagger docs: `/swagger`
- Logs: Serilog structured logging

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

---

**Built with ❤️ for Tugas Besar LaundryAPP Project**