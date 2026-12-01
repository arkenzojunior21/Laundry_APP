# LaundryAPP - Complete Development Task Specification (REA/Codex Ready)

> **Objective**: Complete specification for Codex to rebuild the entire LaundryAPP from zero - a multi-tenant laundry marketplace with Next.js 14 PWA (Customer) + ASP.NET Core 8 Clean Architecture API (Backend) + WPF Desktop (StoreAdmin).
> **REA Source**: Reverse-engineered from chingu-laundry.com (27 outlets, 5 cities, pricing matrix, operational flows)
> **Stack**: Next.js 14 + TypeScript + Tailwind + Baloo 2 + ASP.NET Core 8 + PostgreSQL (Neon) + Redis (Upstash)
> **Deployment**: Vercel (Web) + Render (API) - Free tier with mitigations
> **Roles**: PlatformAdmin / StoreAdmin / Customer

---

## 🎯 PHASE 0: REPOSITORY CLEANUP & INFRASTRUCTURE SETUP

### 0.1 Remove Unnecessary Files/Folders
- Delete `/frontend/desktop` (empty WPF placeholder - real WPF is in `/backend/Laundry.Desktop`)
- Delete build artifacts: `/backend/**/bin`, `/backend/**/obj`, `/frontend/web/.next`, `/frontend/web/node_modules`
- Delete any `.DS_Store`, `Thumbs.db`, `*.log`, `*.tmp` files
- Keep only source code, configs, and documentation

### 0.2 Docker Compose Infrastructure
**File**: `docker-compose.yml`
```yaml
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    container_name: laundry-postgres
    environment:
      POSTGRES_DB: laundryapp
      POSTGRES_USER: laundryuser
      POSTGRES_PASSWORD: laundrypass
    ports:
      - "5433:5432"  # Local dev port (5434 for cloud/Neon)
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U laundryuser -d laundryapp"]
      interval: 10s
      timeout: 5s
      retries: 5

  redis:
    image: redis:7-alpine
    container_name: laundry-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
  redis_data:
```

### 0.3 Environment Configuration Templates

**File**: `backend/Laundry.Api/.env.example`
```env
# Database
CONN__LocalPostgres=Host=localhost;Port=5433;Database=laundryapp;Username=laundryuser;Password=laundrypass
CONN__CloudPostgres=postgres://user:pass@ep-xxx.neon.tech/laundryapp?sslmode=require

# JWT
JWT__SigningKey=your-32-char-min-base64-secret-key-here
JWT__Issuer=LaundryAPP
JWT__Audience=LaundryAPP-Users
JWT__AccessTokenExpiryMinutes=15
JWT__RefreshTokenExpiryDays=7

# Redis (Upstash)
REDIS__ConnectionString=redis://localhost:6379

# WhatsApp
WHATSAPP__DefaultCountryCode=62

# App
ASPNETCORE_ENVIRONMENT=Development
ASPNETCORE_URLS=http://localhost:5104
```

**File**: `frontend/web/.env.example`
```env
NEXT_PUBLIC_API_URL=http://localhost:5104
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_MAPS_API_KEY=your_google_maps_key
NEXT_PUBLIC_DEFAULT_CITY=Bandung
```

### 0.4 Project Fixes Required
1. **Sync Project** (`backend/Laundry.Sync/Laundry.Sync.csproj`): Add `Microsoft.Extensions.Configuration.Abstractions`
2. **API Project** (`backend/Laundry.Api/Laundry.Api.csproj`): Disable StyleCop analyzers
   ```xml
   <PropertyGroup>
     <StyleCopEnabled>false</StyleCopEnabled>
     <EnableNETAnalyzers>false</EnableNETAnalyzers>
   </PropertyGroup>
   ```
3. **Directory.Build.props**: Ensure `<TargetFramework>net8.0</TargetFramework>` and `<LangVersion>12</LangVersion>`
4. **WPF Project** (`backend/Laundry.Desktop/Laundry.Desktop.csproj`): Target `<TargetFramework>net8.0-windows</TargetFramework>` with `<UseWPF>true</UseWPF>`

### 0.5 Verification Command
```bash
# Backend
dotnet build backend/Laundry.Api -c Debug
dotnet build backend/Laundry.Application -c Debug
dotnet build backend/Laundry.Desktop -c Debug
dotnet test backend/Laundry.Tests.Unit --no-build
dotnet test backend/Laundry.Tests.Integration --no-build
dotnet test backend/Laundry.Tests.Desktop --no-build

# Frontend
cd frontend/web && pnpm install && pnpm run type-check
```

**Success Criteria**: All builds exit 0, all tests pass (182 tests: 99 unit + 66 integration + 17 desktop)

---

## 🏗️ PHASE 1: BACKEND - DOMAIN & APPLICATION LAYER (Clean Architecture)

### 1.1 Domain Entities (`backend/Laundry.Domain/Entities/`)

**Core Entities (from REA analysis):**

```csharp
// User.cs
public class User : BaseEntity
{
    public string Email { get; set; }
    public string PasswordHash { get; set; }
    public UserRole Role { get; set; }  // PlatformAdmin, StoreAdmin, Customer
    public Guid? StoreId { get; set; }
    public Store? Store { get; set; }
    public string? RefreshToken { get; set; }
    public DateTime? RefreshTokenExpiry { get; set; }
}

// Store.cs
public class Store : BaseEntity
{
    public string Slug { get; set; }  // URL-friendly unique identifier
    public string Name { get; set; }
    public string? LogoUrl { get; set; }
    public string Phone { get; set; }
    public string Address { get; set; }
    public string City { get; set; }
    public double Lat { get; set; }
    public double Lng { get; set; }
    public TimeOnly OpenTime { get; set; }
    public TimeOnly CloseTime { get; set; }
    public bool IsActive { get; set; }
    public decimal CommissionRate { get; set; }  // Platform commission %
    public ICollection<Outlet> Outlets { get; set; }
    public ICollection<Pricing> Pricings { get; set; }
    public ICollection<User> StoreAdmins { get; set; }
}

// Outlet.cs
public class Outlet : BaseEntity
{
    public Guid StoreId { get; set; }
    public Store Store { get; set; }
    public string Name { get; set; }
    public string Address { get; set; }
    public double Lat { get; set; }
    public double Lng { get; set; }
    public bool IsMain { get; set; }
    public TimeOnly OpenTime { get; set; }
    public TimeOnly CloseTime { get; set; }
    public ICollection<Pricing> Pricings { get; set; }
}

// Service.cs
public class Service : BaseEntity
{
    public string Name { get; set; }  // Cuci Kiloan, Cuci Satuan, Dry Clean, Setrika, Bed Cover, Selimut, Karpet
    public string Category { get; set; }
    public string Unit { get; set; }  // kg, pcs
    public ICollection<Pricing> Pricings { get; set; }
}

// Pricing.cs (Pricing Matrix per outlet per service per tier)
public class Pricing : BaseEntity
{
    public Guid StoreId { get; set; }
    public Guid OutletId { get; set; }
    public Guid ServiceId { get; set; }
    public Outlet Outlet { get; set; }
    public Service Service { get; set; }
    public decimal Reguler { get; set; }    // ~24h
    public decimal OneDay { get; set; }     // 1 hari
    public decimal Express { get; set; }    // 3 jam
    public decimal Quick { get; set; }      // 1 jam
    public int MinQty { get; set; }
}

// Order.cs
public class Order : BaseEntity
{
    public Guid StoreId { get; set; }
    public Guid CustomerId { get; set; }
    public Guid OutletId { get; set; }
    public OrderStatus Status { get; set; }  // BARU, DIPROSES, SELESAI, DIAMBIL, BATAL
    public decimal Total { get; set; }
    public string ItemsJson { get; set; }  // JSON serialized order items
    public string? Notes { get; set; }
    public string? WhatsAppLink { get; set; }
    public DateTime? CompletedAt { get; set; }
    public DateTime? CancelledAt { get; set; }
    public Store Store { get; set; }
    public User Customer { get; set; }
    public Outlet Outlet { get; set; }
    public ICollection<OrderStatusHistory> StatusHistory { get; set; }
    public ICollection<Payment> Payments { get; set; }
}

// OrderStatusHistory.cs
public class OrderStatusHistory : BaseEntity
{
    public Guid OrderId { get; set; }
    public Order Order { get; set; }
    public OrderStatus FromStatus { get; set; }
    public OrderStatus ToStatus { get; set; }
    public string? ChangedBy { get; set; }
    public string? Notes { get; set; }
}

// Payment.cs
public class Payment : BaseEntity
{
    public Guid OrderId { get; set; }
    public Order Order { get; set; }
    public PaymentMethod Method { get; set; }  // CASH, QRIS, TRANSFER
    public PaymentStatus Status { get; set; }  // PENDING, PAID, FAILED, REFUNDED
    public decimal Amount { get; set; }
    public string? TransactionId { get; set; }
    public string? ProviderRef { get; set; }
}

// Campaign.cs
public class Campaign : BaseEntity
{
    public string Code { get; set; }
    public string Name { get; set; }
    public DiscountType DiscountType { get; set; }  // PERCENTAGE, FIXED
    public decimal DiscountValue { get; set; }
    public decimal? MinOrderAmount { get; set; }
    public decimal? MaxDiscountAmount { get; set; }
    public DateTime ValidFrom { get; set; }
    public DateTime ValidUntil { get; set; }
    public int UsageLimit { get; set; }
    public int UsedCount { get; set; }
    public bool IsActive { get; set; }
    public ICollection<Guid> ApplicableOutletIds { get; set; }
    public ICollection<Guid> ApplicableServiceIds { get; set; }
}

// Enums
public enum UserRole { PlatformAdmin, StoreAdmin, Customer, Courier }
public enum OrderStatus { BARU, DIPROSES, SELESAI, DIAMBIL, BATAL }
public enum PaymentMethod { CASH, QRIS, TRANSFER }
public enum PaymentStatus { PENDING, PAID, FAILED, REFUNDED }
public enum DiscountType { PERCENTAGE, FIXED }
```

### 1.2 Value Objects
```csharp
// Money.cs
public record Money(decimal Amount, string Currency = "IDR")
{
    public static Money Zero => new(0);
    public static Money FromDecimal(decimal amount) => new(amount);
    public Money Add(Money other) => new(Amount + other.Amount);
    public Money Subtract(Money other) => new(Amount - other.Amount);
    public Money Multiply(int qty) => new(Amount * qty);
    public override string ToString() => $"Rp {Amount:N0}";
}

// Address.cs
public record Address(string Street, string City, double Lat, double Lng, string? PostalCode = null);
```

### 1.3 Repository Interfaces (`backend/Laundry.Domain/Repositories/`)
```csharp
// IRepository<T> (generic)
public interface IRepository<T> where T : BaseEntity
{
    Task<T?> GetByIdAsync(Guid id);
    Task<IReadOnlyList<T>> GetAllAsync();
    Task<T> AddAsync(T entity);
    Task UpdateAsync(T entity);
    Task DeleteAsync(T entity);
    Task<int> CountAsync(Expression<Func<T, bool>> predicate);
}

// Specific repositories
public interface IUserRepository : IRepository<User>
{
    Task<User?> GetByEmailAsync(string email);
    Task<User?> GetByRefreshTokenAsync(string token);
    Task<IReadOnlyList<User>> GetByStoreIdAsync(Guid storeId);
    Task<IReadOnlyList<User>> GetByRoleAsync(UserRole role);
}

public interface IStoreRepository : IRepository<Store>
{
    Task<Store?> GetBySlugAsync(string slug);
    Task<IReadOnlyList<Store>> GetActiveStoresAsync();
    Task<IReadOnlyList<Store>> GetStoresByCityAsync(string city);
    Task<IReadOnlyList<Store>> GetNearbyStoresAsync(double lat, double lng, double radiusKm);
}

public interface IOutletRepository : IRepository<Outlet>
{
    Task<IReadOnlyList<Outlet>> GetByStoreIdAsync(Guid storeId);
    Task<Outlet?> GetMainOutletAsync(Guid storeId);
}

public interface IPricingRepository : IRepository<Pricing>
{
    Task<IReadOnlyList<Pricing>> GetByStoreIdAsync(Guid storeId);
    Task<IReadOnlyList<Pricing>> GetByOutletIdAsync(Guid outletId);
    Task<Pricing?> GetByOutletAndServiceAsync(Guid outletId, Guid serviceId);
    Task<IReadOnlyList<Pricing>> GetPricingMatrixAsync(Guid storeId);
}

public interface IOrderRepository : IRepository<Order>
{
    Task<PagedResult<Order>> GetByCustomerAsync(Guid customerId, int page, int pageSize);
    Task<PagedResult<Order>> GetByStoreAsync(Guid storeId, int page, int pageSize, OrderStatus? status);
    Task<PagedResult<Order>> GetByOutletAsync(Guid outletId, int page, int pageSize);
    Task<Order?> GetWithDetailsAsync(Guid id);
}

public interface ICampaignRepository : IRepository<Campaign>
{
    Task<Campaign?> GetByCodeAsync(string code);
    Task<IReadOnlyList<Campaign>> GetActiveCampaignsAsync(Guid storeId, Guid outletId, Guid serviceId, decimal orderAmount);
}
```

### 1.4 Application DTOs (`backend/Laundry.Application/DTOs/`)

**Auth DTOs:**
```csharp
public record RegisterDto(string Email, string Password, string FullName, string Phone);
public record LoginDto(string Email, string Password);
public record AuthResponseDto(string AccessToken, string RefreshToken, UserRole Role, Guid? StoreId, string Email, string FullName);
public record RefreshTokenDto(string RefreshToken);
```

**Store DTOs:**
```csharp
public record StoreDto(Guid Id, string Slug, string Name, string? LogoUrl, string Phone, string Address, string City, double Lat, double Lng, TimeOnly OpenTime, TimeOnly CloseTime, bool IsActive);
public record StoreDetailDto : StoreDto
{
    public ICollection<OutletDto> Outlets { get; init; }
    public ICollection<PricingDto> PricingMatrix { get; init; }
}
public record OutletDto(Guid Id, string Name, string Address, double Lat, double Lng, bool IsMain, TimeOnly OpenTime, TimeOnly CloseTime);
public record PricingDto(Guid Id, Guid OutletId, string OutletName, Guid ServiceId, string ServiceName, string Category, string Unit, decimal Reguler, decimal OneDay, decimal Express, decimal Quick, int MinQty);
public record CreateStoreDto(string Slug, string Name, string? LogoUrl, string Phone, string Address, string City, double Lat, double Lng, TimeOnly OpenTime, TimeOnly CloseTime, decimal CommissionRate);
public record UpdateStoreDto(string? Name, string? LogoUrl, string? Phone, string? Address, string? City, double? Lat, double? Lng, TimeOnly? OpenTime, TimeOnly? CloseTime, bool? IsActive, decimal? CommissionRate);
```

**Order DTOs:**
```csharp
public record CreateOrderDto(
    Guid StoreId,
    Guid OutletId,
    CustomerInfoDto Customer,
    ICollection<OrderItemDto> Items,
    string? Notes,
    PaymentMethod PaymentMethod
);

public record CustomerInfoDto(string FullName, string Phone, string Address, double? Lat, double? Lng);
public record OrderItemDto(Guid ServiceId, string ServiceName, string Category, string Unit, int Qty, decimal UnitPrice, decimal Subtotal);
public record OrderDto(Guid Id, string OrderNumber, Guid StoreId, string StoreName, Guid OutletId, string OutletName, OrderStatus Status, decimal Total, DateTime CreatedAt, DateTime? CompletedAt);
public record OrderDetailDto : OrderDto
{
    public CustomerInfoDto Customer { get; init; }
    public ICollection<OrderItemDto> Items { get; init; }
    public string? Notes { get; init; }
    public string? WhatsAppLink { get; init; }
    public ICollection<PaymentDto> Payments { get; init; }
    public ICollection<OrderStatusHistoryDto> StatusHistory { get; init; }
}
public record OrderStatusHistoryDto(DateTime Timestamp, OrderStatus FromStatus, OrderStatus ToStatus, string? ChangedBy, string? Notes);
public record PaymentDto(Guid Id, PaymentMethod Method, PaymentStatus Status, decimal Amount, DateTime CreatedAt);
```

**Campaign DTOs:**
```csharp
public record CampaignDto(Guid Id, string Code, string Name, DiscountType DiscountType, decimal DiscountValue, decimal? MinOrderAmount, decimal? MaxDiscountAmount, DateTime ValidFrom, DateTime ValidUntil, int UsageLimit, int UsedCount, bool IsActive, ICollection<Guid> ApplicableOutletIds, ICollection<Guid> ApplicableServiceIds);
public record CreateCampaignDto(string Code, string Name, DiscountType DiscountType, decimal DiscountValue, decimal? MinOrderAmount, decimal? MaxDiscountAmount, DateTime ValidFrom, DateTime ValidUntil, int UsageLimit, ICollection<Guid> ApplicableOutletIds, ICollection<Guid> ApplicableServiceIds);
public record ValidateCampaignDto(string Code, Guid StoreId, Guid OutletId, Guid ServiceId, decimal OrderAmount);
public record CampaignValidationResultDto(bool IsValid, decimal DiscountAmount, string? ErrorMessage);
```

### 1.5 Service Interfaces (`backend/Laundry.Application/Interfaces/`)
```csharp
public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
    Task<AuthResponseDto> RefreshTokenAsync(RefreshTokenDto dto);
    Task RevokeRefreshTokenAsync(Guid userId);
}

public interface IStoreService
{
    Task<PagedResult<StoreDto>> GetStoresAsync(double? lat, double? lng, string? city, int page, int pageSize);
    Task<StoreDetailDto?> GetStoreBySlugAsync(string slug);
    Task<StoreDetailDto?> GetStoreDetailAsync(Guid id);
    Task<StoreDto> CreateStoreAsync(CreateStoreDto dto, Guid ownerId);
    Task<StoreDto> UpdateStoreAsync(Guid id, UpdateStoreDto dto);
    Task DeleteStoreAsync(Guid id);
    Task<OutletDto> CreateOutletAsync(Guid storeId, CreateOutletDto dto);
    Task<OutletDto> UpdateOutletAsync(Guid id, UpdateOutletDto dto);
    Task DeleteOutletAsync(Guid id);
    Task<PricingDto> CreatePricingAsync(Guid storeId, CreatePricingDto dto);
    Task<PricingDto> UpdatePricingAsync(Guid id, UpdatePricingDto dto);
    Task DeletePricingAsync(Guid id);
    Task<IReadOnlyList<PricingDto>> GetPricingMatrixAsync(Guid storeId);
    Task<IReadOnlyList<PricingDto>> GetPricingByOutletAsync(Guid outletId);
}

public interface IOrderService
{
    Task<OrderDetailDto> CreateOrderAsync(CreateOrderDto dto);
    Task<PagedResult<OrderDto>> GetMyOrdersAsync(Guid customerId, int page, int pageSize);
    Task<OrderDetailDto?> GetOrderDetailAsync(Guid id);
    Task<OrderDetailDto?> GetOrderByNumberAsync(string orderNumber);
    Task CancelOrderAsync(Guid id, Guid customerId);
}

public interface IStoreAdminOrderService
{
    Task<PagedResult<OrderDto>> GetStoreOrdersAsync(Guid storeId, OrderStatus? status, int page, int pageSize);
    Task<OrderDetailDto?> GetOrderDetailAsync(Guid id);
    Task<OrderDetailDto> UpdateOrderStatusAsync(Guid id, OrderStatus newStatus, string changedBy);
    Task<OrderDetailDto> CreateWalkInOrderAsync(CreateWalkInOrderDto dto);
}

public interface IPricingService
{
    Task<decimal> CalculatePriceAsync(Guid outletId, Guid serviceId, string tier, int qty);
    Task<decimal> CalculateOrderTotalAsync(Guid outletId, ICollection<OrderItemDto> items);
}

public interface ICampaignService
{
    Task<CampaignValidationResultDto> ValidateCampaignAsync(ValidateCampaignDto dto);
    Task<CampaignDto> CreateCampaignAsync(CreateCampaignDto dto);
    Task<CampaignDto> UpdateCampaignAsync(Guid id, UpdateCampaignDto dto);
    Task DeleteCampaignAsync(Guid id);
}

public interface IGeoService
{
    double CalculateDistance(double lat1, double lng1, double lat2, double lng2);
    Task<IReadOnlyList<StoreDto>> GetNearbyStoresAsync(double lat, double lng, double radiusKm);
    Task<IReadOnlyList<StoreDto>> GetStoresByCityAsync(string city);
}

public interface IWhatsAppService
{
    string GenerateOrderConfirmationMessage(OrderDetailDto order);
    string GenerateWalkInConfirmationMessage(OrderDetailDto order);
    string GenerateStatusUpdateMessage(OrderDetailDto order, OrderStatus newStatus);
}
```

### 1.6 Service Implementations (`backend/Laundry.Application/Services/`)
All services must implement the interfaces with:
- **Ardalis.GuardClauses** for input validation
- **MediatR** for command/query handling
- **EF Core** repositories for data access
- **UnitOfWork** pattern for transactions
- **Serilog** for structured logging

Key implementation patterns:
```csharp
// Example: OrderService.CreateOrderAsync
public async Task<OrderDetailDto> CreateOrderAsync(CreateOrderDto dto)
{
    Guard.Against.Null(dto);
    Guard.Against.NullOrEmpty(dto.Items);

    var store = await _storeRepository.GetByIdAsync(dto.StoreId);
    Guard.Against.NotFound(dto.StoreId, store);

    var outlet = await _outletRepository.GetByIdAsync(dto.OutletId);
    Guard.Against.NotFound(dto.OutletId, outlet);

    // Calculate pricing for each item
    var items = new List<OrderItem>();
    decimal total = 0;
    foreach (var itemDto in dto.Items)
    {
        var pricing = await _pricingRepository.GetByOutletAndServiceAsync(dto.OutletId, itemDto.ServiceId);
        Guard.Against.NotFound(itemDto.ServiceId, pricing);

        decimal unitPrice = itemDto.Tier switch
        {
            "Reguler" => pricing.Reguler,
            "OneDay" => pricing.OneDay,
            "Express" => pricing.Express,
            "Quick" => pricing.Quick,
            _ => pricing.Reguler
        };

        var item = new OrderItem
        {
            ServiceId = itemDto.ServiceId,
            Category = itemDto.Category,
            Unit = itemDto.Unit,
            Qty = itemDto.Qty,
            Price = unitPrice,
            Subtotal = unitPrice * itemDto.Qty
        };
        items.Add(item);
        total += item.Subtotal;
    }

    // Create order
    var order = new Order
    {
        StoreId = dto.StoreId,
        CustomerId = dto.Customer.Id,
        OutletId = dto.OutletId,
        Status = OrderStatus.BARU,
        Total = total,
        ItemsJson = JsonSerializer.Serialize(items),
        Notes = dto.Notes
    };

    await _orderRepository.AddAsync(order);
    await _unitOfWork.SaveChangesAsync();

    // Generate WhatsApp link
    var whatsAppLink = _whatsAppService.GenerateOrderConfirmationMessage(order);
    order.WhatsAppLink = whatsAppLink;
    await _orderRepository.UpdateAsync(order);
    await _unitOfWork.SaveChangesAsync();

    return MapToOrderDetailDto(order);
}
```

### 1.7 MediatR Handlers (`backend/Laundry.Application/Handlers/`)
All commands/queries follow pattern:
- **Commands**: Create, Update, Delete operations
- **Queries**: Read operations
- **Handlers**: Single responsibility, injected dependencies

Required handlers:
- Auth: RegisterCommand, LoginCommand, RefreshTokenCommand, GetCurrentUserQuery
- Store: CreateStoreCommand, UpdateStoreCommand, DeleteStoreCommand, GetStoreQuery, GetStoresQuery, GetStoreBySlugQuery
- Outlet: CreateOutletCommand, UpdateOutletCommand, DeleteOutletCommand, GetOutletsQuery
- Pricing: CreatePricingCommand, UpdatePricingCommand, DeletePricingCommand, GetPricingMatrixQuery
- Order: CreateOrderCommand, GetMyOrdersQuery, GetOrderDetailQuery, CancelOrderCommand
- StoreAdmin Order: GetStoreOrdersQuery, GetStoreOrderDetailQuery, UpdateOrderStatusCommand, CreateWalkInOrderCommand
- Campaign: CreateCampaignCommand, UpdateCampaignCommand, DeleteCampaignCommand, ValidateCampaignQuery

### 1.8 Validators (`backend/Laundry.Application/Validators/`)
FluentValidation for all DTOs:
- RegisterDtoValidator, LoginDtoValidator
- CreateStoreDtoValidator, UpdateStoreDtoValidator
- CreateOutletDtoValidator, UpdateOutletDtoValidator
- CreatePricingDtoValidator, UpdatePricingDtoValidator
- CreateOrderDtoValidator, OrderItemDtoValidator
- CreateCampaignDtoValidator, ValidateCampaignDtoValidator

### 1.9 Dependency Injection (`backend/Laundry.Application/DependencyInjection.cs`)
```csharp
public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly()));
        services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IStoreService, StoreService>();
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<IStoreAdminOrderService, StoreAdminOrderService>();
        services.AddScoped<IPricingService, PricingService>();
        services.AddScoped<ICampaignService, CampaignService>();
        services.AddScoped<IGeoService, GeoService>();
        services.AddScoped<IWhatsAppService, WhatsAppService>();
        return services;
    }
}
```

---

## 🌐 PHASE 2: BACKEND - API CONTROLLERS & ENDPOINTS

### 2.1 Minimal API Structure (`backend/Laundry.Api/`)
**Program.cs** - Configure services, middleware, endpoints
**Extensions** - Service registration, middleware pipeline

### 2.2 Endpoint Groups

**Public Endpoints (Customer):**
```csharp
// Auth
POST /api/auth/register       -> RegisterCommand
POST /api/auth/login          -> LoginCommand
POST /api/auth/refresh        -> RefreshTokenCommand
GET  /api/auth/me             -> GetCurrentUserQuery (JWT required)

// Stores
GET /api/stores               -> GetStoresQuery (lat, lng, city, page, limit)
GET /api/stores/{slug}        -> GetStoreBySlugQuery
GET /api/stores/{slug}/pricing -> GetPricingMatrixQuery
GET /api/stores/{slug}/outlets -> GetOutletsQuery

// Orders (Customer)
POST /api/orders              -> CreateOrderCommand (JWT required, Customer role)
GET /api/orders/my            -> GetMyOrdersQuery (JWT required, Customer role)
GET /api/orders/{id}          -> GetOrderDetailQuery (JWT required)
```

**StoreAdmin Endpoints (JWT + STORE_ADMIN + storeId match):**
```csharp
GET  /api/store/orders              -> GetStoreOrdersQuery
GET  /api/store/orders/{id}         -> GetStoreOrderDetailQuery
PATCH /api/store/orders/{id}/status -> UpdateOrderStatusCommand
POST /api/store/walkin              -> CreateWalkInOrderCommand

GET  /api/store/pricing             -> GetPricingMatrixQuery
POST /api/store/pricing             -> CreatePricingCommand
PUT  /api/store/pricing/{id}        -> UpdatePricingCommand
DELETE /api/store/pricing/{id}      -> DeletePricingCommand

GET  /api/store/outlets             -> GetOutletsQuery
POST /api/store/outlets             -> CreateOutletCommand
PUT  /api/store/outlets/{id}        -> UpdateOutletCommand
DELETE /api/store/outlets/{id}      -> DeleteOutletCommand

GET /api/store/reports/daily        -> GetDailyReportQuery
GET /api/store/reports/monthly      -> GetMonthlyReportQuery
```

**PlatformAdmin Endpoints (JWT + PLATFORM_ADMIN):**
```csharp
GET  /api/admin/stores              -> GetAllStoresQuery
POST /api/admin/stores              -> CreateStoreCommand
PUT  /api/admin/stores/{id}         -> UpdateStoreCommand
DELETE /api/admin/stores/{id}       -> DeleteStoreCommand

GET  /api/admin/outlets             -> GetAllOutletsQuery
GET  /api/admin/campaigns           -> GetCampaignsQuery
POST /api/admin/campaigns           -> CreateCampaignCommand
PUT  /api/admin/campaigns/{id}      -> UpdateCampaignCommand
DELETE /api/admin/campaigns/{id}    -> DeleteCampaignCommand
GET  /api/admin/audit-logs          -> GetAuditLogsQuery
GET  /api/admin/dashboard/stats     -> GetPlatformStatsQuery
```

### 2.3 Middleware Pipeline
```csharp
// Order in Program.cs:
app.UseSerilogRequestLogging();
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();  // 100 requests/15min per IP
app.UseGlobalExceptionHandler();
app.MapEndpoints();
```

### 2.4 Swagger/OpenAPI
```csharp
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo { Title = "LaundryAPP API", Version = "v1" });
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});
```

---

## 🗄️ PHASE 3: DATABASE MIGRATIONS & SEEDING

### 3.1 EF Core Configuration
- **DbContext**: `LaundryDbContext` in `Laundry.Infrastructure`
- **Configurations**: Fluent API in `EntityConfigurations/`
- **Owned Types**: Money, Address as owned types
- **Indexes**: On Slug, Email, Phone, Status, CreatedAt
- **Constraints**: Unique constraints on Store.Slug, User.Email

### 3.2 Migration Commands
```bash
cd backend/Laundry.Infrastructure
dotnet ef migrations add InitialCreate --startup-project ../Laundry.Api
dotnet ef database update --startup-project ../Laundry.Api
```

### 3.3 Seed Data (from REA chingu-laundry.com)
**File**: `backend/Laundry.Infrastructure/Seeding/DataSeeder.cs`

**Cities (5):** Bandung, Jakarta, Bekasi, Cimahi, Semarang

**Outlets (27):** Exact addresses, lat/lng, operating hours from REA capture

**Services (7):** Cuci Kiloan (kg), Cuci Satuan (pcs), Dry Clean (pcs), Setrika (kg), Bed Cover (pcs), Selimut (pcs), Karpet (pcs)

**Pricing Matrix:** 4 tiers (Reguler, 1 Hari, Express, Quick) per outlet per service

**Sample Users:**
- PlatformAdmin: admin@laundryapp.com / Admin123!
- StoreAdmin 1: store1@laundryapp.com / Store123! (Chingu Bandung)
- StoreAdmin 2: store2@laundryapp.com / Store123! (Chingu Jakarta)
- Customer: customer@laundryapp.com / Customer123!

---

## 🖥️ PHASE 4: NEXT.JS FRONTEND - CUSTOMER PAGES

### 4.1 Project Structure (`frontend/web/`)
```
src/
├── app/
│   ├── (public)/
│   │   ├── layout.tsx           # Public layout with header/footer
│   │   ├── page.tsx             # Landing page
│   │   ├── stores/
│   │   │   ├── page.tsx         # Store grid with geo-sort, city tabs
│   │   │   └── [slug]/
│   │   │       ├── page.tsx     # Storefront: hero, outlets, pricing table
│   │   │       └── order/
│   │   │           ├── step1/page.tsx  # Customer info
│   │   │           ├── step2/page.tsx  # Services & weight
│   │   │           └── step3/page.tsx  # Summary & WA handoff
│   │   ├── auth/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   └── (dashboard)/
│   │       ├── layout.tsx       # Auth layout with sidebar
│   │       ├── dashboard/page.tsx     # Order history
│   │       └── orders/[id]/page.tsx   # Order detail
├── components/
│   ├── ui/                      # Reusable UI components (Button, Card, Input, etc.)
│   ├── layout/                  # Header, Footer, Sidebar
│   ├── store/                   # StoreCard, PricingTable, OutletSelector
│   ├── order/                   # OrderForm steps, OrderSummary, WAButton
│   └── charts/                  # SVG charts (LineChart, BarChart)
├── lib/
│   ├── api.ts                   # Axios client with interceptors
│   ├── auth.ts                  # JWT token management
│   ├── utils.ts                 # Helpers (formatCurrency, calculateDistance)
│   └── validations.ts           # Zod schemas
├── types/
│   ├── store.ts
│   ├── order.ts
│   ├── campaign.ts
│   └── enums.ts
├── hooks/
│   ├── useAuth.ts
│   ├── useStores.ts
│   └── useOrders.ts
└── styles/
    └── globals.css              # Design tokens, Tailwind imports
```

### 4.2 Design System Implementation (`globals.css`)
```css
:root {
  /* Chingu clone colors from REA */
  --color-primary: #00BFA6;      /* Teal - primary actions */
  --color-secondary: #1ABC9C;    /* Cyan - secondary */
  --color-accent: #FFD700;       /* Gold - highlights */
  --color-danger: #E74C3C;       /* Red - errors */
  --color-success: #27AE60;      /* Green - success */
  --color-dark: #2C3E50;         /* Dark text */
  --color-light: #ECF0F1;        /* Light bg */
  --color-medium: #95A5A6;       /* Medium gray */

  --font-family: 'Baloo 2', system-ui, sans-serif;
  --shadow-chingu: 0 4px 20px -4px rgb(0 191 166 / 0.3), 0 2px 8px -2px rgb(0 191 166 / 0.15);
  --radius-xl: 12px;
  --radius-2xl: 16px;
  --ease-chingu: cubic-bezier(0.4, 0, 0.2, 1);
}

@font-face {
  font-family: 'Baloo 2';
  src: url('/fonts/Baloo2-VariableFont_wght.woff2') format('woff2');
  font-weight: 500 800;
  font-display: swap;
}
```

### 4.3 Key Pages Implementation

**Landing Page** (`app/(public)/page.tsx`):
- Hero with value props, geo-location request
- CTA to stores grid
- Auto-detect city, show nearest stores

**Stores Grid** (`app/(public)/stores/page.tsx`):
- City tabs: Semua / Bandung / Jakarta / Bekasi / Cimahi / Semarang
- Store cards with distance badge "Terdekat X km"
- Geo-sorted by Haversine distance

**Storefront** (`app/(public)/stores/[slug]/page.tsx`):
- Hero: logo, name, phone, rating
- Operating hours with open/closed status
- Outlet selector with map pins
- Pricing table: 4 columns (Reguler, 1 Hari, Express, Quick) × service rows
- "Order Sekarang" CTA

**3-Step Order Form:**
1. **Step 1** (`order/step1/page.tsx`): Customer info form (nama, alamat, WA, outlet pilih)
2. **Step 2** (`order/step2/page.tsx`): Service selection, weight/qty input, auto-pricing
3. **Step 3** (`order/step3/page.tsx`): Summary, payment method, WA deep link generation

**WhatsApp Deep Link Format:**
```typescript
function generateWhatsAppLink(phone: string, order: OrderDetail): string {
  const message = `*ORDER CONFIRMATION*%0A` +
    `Store: ${order.storeName}%0A` +
    `Outlet: ${order.outletName}%0A` +
    `Customer: ${order.customer.fullName}%0A` +
    `WA: ${order.customer.phone}%0A` +
    `Items:%0A` +
    order.items.map(i => `- ${i.serviceName}: ${i.qty}${i.unit} @ ${i.tier} = ${formatCurrency(i.subtotal)}`).join('%0A') + `%0A` +
    `Total: ${formatCurrency(order.total)}%0A` +
    `Status: BARU`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
```

---

## 🔐 PHASE 5: CUSTOMER DASHBOARD & AUTHENTICATION

### 5.1 NextAuth.js Configuration
```typescript
// auth.config.ts
export default {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials)
        });
        if (!res.ok) return null;
        const data = await res.json();
        return { ...data.user, accessToken: data.accessToken, refreshToken: data.refreshToken };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.accessToken = user.accessToken;
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      return session;
    }
  },
  pages: { signIn: '/auth/login' }
}
```

### 5.2 Auth Context & Protected Routes
- `useAuth` hook for token management
- Automatic token refresh on 401
- Role-based route protection

### 5.3 Customer Dashboard Pages
- **Order History**: Paginated table with status badges, filter by status/date
- **Order Detail**: Items breakdown, pricing, WA contact button, status timeline
- **Profile**: Edit info, change password

---

## 🏪 PHASE 6: STOREADMIN WEB DASHBOARD

### 6.1 Layout & Navigation
- Sidebar: Orders, Walk-in POS, Pricing, Outlets, Reports
- TopBar: Store switcher (multi-outlet), notifications, profile
- Role guard: STORE_ADMIN only

### 6.2 Pages
- **Orders Management**: Table with real-time status updates (SignalR polling 10s)
- **Walk-in POS**: Quick order form, outlet select, auto-pricing, payment (Cash/QRIS), thermal print
- **Pricing Management**: Inline editable DataGrid (4 tiers × services per outlet)
- **Outlets CRUD**: Form with map picker (Leaflet/Mapbox), operating hours
- **Reports**: Daily/Monthly charts (Revenue, Orders, Per Service), CSV export

---

## 🌍 PHASE 7: PLATFORMADMIN DASHBOARD

### 7.1 Layout & Navigation
- Sidebar: Stores, Outlets, Campaigns, Audit Logs, Settings
- Platform-wide metrics cards

### 7.2 Pages
- **Stores Management**: CRUD, assign StoreAdmins, commission settings
- **Campaigns Management**: Create promo codes, validity, usage limits, outlet targeting
- **Audit Logs**: Paginated table, filter by user/action/entity, export

---

## 🚀 PHASE 8: DEPLOYMENT & PRODUCTION

### 8.1 Vercel (Frontend)
```json
// vercel.json
{
  "buildCommand": "pnpm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "env": {
    "NEXT_PUBLIC_API_URL": "@api-url",
    "NEXT_PUBLIC_APP_URL": "@app-url"
  },
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-XSS-Protection", "value": "1; mode=block" }
      ]
    }
  ]
}
```

### 8.2 Render (API)
```yaml
# render.yaml
services:
  - type: web
    name: laundry-api
    env: docker
    dockerfilePath: ./backend/Laundry.Api/Dockerfile
    envVars:
      - key: CONN__CloudPostgres
        fromDatabase: laundry-db
      - key: JWT__SigningKey
        generateValue: true
      - key: REDIS__ConnectionString
        fromService: laundry-redis
    healthCheckPath: /api/health
    autoDeploy: true
```

### 8.3 GitHub Actions CI/CD
```yaml
# .github/workflows/ci-cd.yml
name: CI/CD
on:
  push:
    branches: [main]
  workflow_dispatch:
  schedule:
    - cron: '*/10 * * * *'  # Ping Render every 10 min to prevent sleep

jobs:
  test-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-dotnet@v4
        with: { dotnet-version: '8.0.x' }
      - run: dotnet restore backend/Laundry.Api
      - run: dotnet build backend/Laundry.Api --no-restore
      - run: dotnet test backend/Laundry.Tests.Unit --no-build
      - run: dotnet test backend/Laundry.Tests.Integration --no-build

  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v4
        with: { node-version: '20', cache: 'pnpm' }
      - run: pnpm install --frozen-lockfile
        working-directory: frontend/web
      - run: pnpm run type-check
        working-directory: frontend/web
      - run: pnpm run build
        working-directory: frontend/web

  deploy-frontend:
    needs: test-frontend
    runs-on: ubuntu-latest
    steps:
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'

  deploy-backend:
    needs: test-backend
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: render/action@v1
        with:
          api-key: ${{ secrets.RENDER_API_KEY }}
          service-id: ${{ secrets.RENDER_SERVICE_ID }}
```

### 8.4 Free Tier Mitigations
- **Render Sleep**: GitHub Actions cron ping every 10 min to `/api/health`
- **Neon Storage**: Archive old orders (export CSV, delete), monitor usage
- **Upstash Redis**: Set TTL on all keys, monitor request count

---

## ✅ DEFINITION OF DONE (Complete System)

| Phase | Criteria |
|-------|----------|
| 0 | `dotnet build` clean, `docker-compose up -d` healthy, all tests pass |
| 1 | All Domain entities, Repositories, DTOs, Services, Handlers, Validators compile and unit tests pass |
| 2 | API runs at `localhost:5104/swagger`, all endpoints return correct status codes |
| 3 | Local PostgreSQL has 27 outlets, 5 cities, pricing matrix seeded from REA data |
| 4 | `/store/[slug]` renders pricing table, 3-step order form → WA link opens with prefilled message |
| 5 | Customer can register, login, see order history, view order detail, track status |
| 6 | StoreAdmin can manage orders, POS walk-in, pricing, outlets, view reports |
| 7 | PlatformAdmin can manage stores, campaigns, view audit logs |
| 8 | Production URLs live on Vercel + Render, E2E test passes, all 3 roles functional |

---

## 📦 CODEX EXECUTION INSTRUCTIONS

### For Codex to Rebuild From Zero:

1. **Clone Repository**: `git clone <repo-url>`
2. **Run Phase 0**: Execute cleanup and infra setup
3. **Run Phase 1-3**: Build backend completely (domain → application → API → database)
4. **Run Phase 4-7**: Build frontend completely (public pages → auth → dashboards)
5. **Run Phase 8**: Deploy to production

### Key Files Codex Must Create/Modify:

**Backend:**
- `backend/Laundry.Domain/Entities/*.cs` (8 entities + enums)
- `backend/Laundry.Domain/Repositories/*.cs` (6 interfaces)
- `backend/Laundry.Application/DTOs/*.cs` (20+ DTOs)
- `backend/Laundry.Application/Interfaces/*.cs` (7 service interfaces)
- `backend/Laundry.Application/Services/*.cs` (7 implementations)
- `backend/Laundry.Application/Handlers/*.cs` (20+ handlers)
- `backend/Laundry.Application/Validators/*.cs` (15+ validators)
- `backend/Laundry.Application/DependencyInjection.cs`
- `backend/Laundry.Infrastructure/Configurations/*.cs` (EF configs)
- `backend/Laundry.Infrastructure/Seeding/DataSeeder.cs`
- `backend/Laundry.Api/Program.cs` + endpoint modules
- `backend/Laundry.Api/Dockerfile`
- `backend/Laundry.Tests.Unit/*` + `backend/Laundry.Tests.Integration/*`

**Frontend:**
- `frontend/web/package.json` + `pnpm-lock.yaml`
- `frontend/web/next.config.js` + `tailwind.config.ts` + `tsconfig.json`
- `frontend/web/src/app/**/*.tsx` (all pages)
- `frontend/web/src/components/**/*.tsx` (all components)
- `frontend/web/src/lib/api.ts` + `auth.ts` + `utils.ts`
- `frontend/web/src/types/*.ts`
- `frontend/web/src/hooks/*.ts`
- `frontend/web/src/styles/globals.css`
- `frontend/web/public/fonts/Baloo2-VariableFont_wght.woff2`
- `frontend/web/public/manifest.json`

**Infrastructure:**
- `docker-compose.yml`
- `.env.example` (both backend and frontend)
- `.github/workflows/ci-cd.yml`
- `vercel.json` + `render.yaml`
- `README.md` + `PRD.md` + `task.md` (this file)

### REA Reference Data (Must Include):
- 27 outlets exact data (city, address, lat/lng, hours)
- 7 services with categories/units
- 4 pricing tiers per service per outlet
- WhatsApp message format from chingu-laundry.com
- Design tokens extracted from REA capture

---

## 🎯 IMMEDIATE NEXT ACTIONS

1. **Phase 0.4-0.6**: Fix Sync project, disable StyleCop, verify full build
2. **Phase 1**: Implement Domain entities → Application layer → Unit tests
3. **Phase 2**: Implement API endpoints → Swagger verification
4. **Phase 3**: EF Core migrations → Seed REA data
5. **Phase 4**: Next.js storefront + 3-step order flow + WA handoff
6. **Phase 5**: Customer auth + dashboard
7. **Phase 6**: StoreAdmin dashboard
8. **Phase 7**: PlatformAdmin dashboard
9. **Phase 8**: Deploy + E2E smoke test

**Total Estimated: 14-16 hours autonomous execution**

---

*Document Version: 2.0 (REA/Codex Complete Specification)*
*Last Updated: 2026-11-29*
*Status: **READY FOR CODEX EXECUTION***
*Model: REA (Resources-Events-Agents) reverse-engineered from chingu-laundry.com*
