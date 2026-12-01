"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const utils_1 = require("../src/shared/utils");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seed...');
    // Hash password for all test users
    const passwordHash = await bcryptjs_1.default.hash('password123', 12);
    // ============================================
    // 1. PLATFORM ADMIN
    // ============================================
    const platformAdmin = await prisma.user.upsert({
        where: { email: 'admin@laundryapp.com' },
        update: {},
        create: {
            email: 'admin@laundryapp.com',
            passwordHash,
            fullName: 'Platform Admin',
            phone: '+6281234567890',
            role: 'PLATFORM_ADMIN',
        },
    });
    console.log('✅ Platform Admin created:', platformAdmin.email);
    // ============================================
    // 2. STORES & OUTLETS (27 outlets across 5 cities)
    // ============================================
    const cities = ['Bandung', 'Jakarta', 'Bekasi', 'Cimahi', 'Semarang'];
    const storeData = [
        {
            slug: 'chingu-laundry',
            name: 'Chingu Laundry',
            phone: '+622287654321',
            address: 'Jl. Cihampelas No. 123',
            city: 'Bandung',
            lat: -6.9147,
            lng: 107.6098,
            openTime: '08:00',
            closeTime: '22:00',
            commissionRate: 0.10,
            outlets: [
                {
                    code: 'BDG-CHM',
                    name: 'Cihampelas',
                    address: 'Jl. Cihampelas No. 123, Bandung',
                    lat: -6.9147,
                    lng: 107.6098,
                    isMain: true,
                    openTime: '08:00',
                    closeTime: '22:00',
                    whatsappNumber: '6281234567890',
                    email: 'cihampelas@chingu.com',
                },
                {
                    code: 'BDG-DAG',
                    name: 'Dago',
                    address: 'Jl. Dago No. 45, Bandung',
                    lat: -6.8855,
                    lng: 107.6186,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '21:00',
                    whatsappNumber: '6281234567891',
                    email: 'dago@chingu.com',
                },
                {
                    code: 'BDG-STB',
                    name: 'Setiabudi',
                    address: 'Jl. Setiabudi No. 88, Bandung',
                    lat: -6.8956,
                    lng: 107.6213,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '21:00',
                    whatsappNumber: '6281234567892',
                    email: 'setiabudi@chingu.com',
                },
                {
                    code: 'BDG-SUK',
                    name: 'Sukajadi',
                    address: 'Jl. Sukajadi No. 210, Bandung',
                    lat: -6.8723,
                    lng: 107.5945,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '21:00',
                    whatsappNumber: '6281234567893',
                    email: 'sukajadi@chingu.com',
                },
            ],
        },
        {
            slug: 'chingu-laundry-jakarta',
            name: 'Chingu Laundry Jakarta',
            phone: '+622187654321',
            address: 'Jl. Sudirman No. 456, Jakarta',
            city: 'Jakarta',
            lat: -6.2088,
            lng: 106.8456,
            openTime: '07:00',
            closeTime: '23:00',
            commissionRate: 0.12,
            outlets: [
                {
                    code: 'JKT-SUD',
                    name: 'Sudirman',
                    address: 'Jl. Sudirman No. 456, Jakarta',
                    lat: -6.2088,
                    lng: 106.8456,
                    isMain: true,
                    openTime: '07:00',
                    closeTime: '23:00',
                    whatsappNumber: '6281234567894',
                    email: 'sudirman@chingu.com',
                },
                {
                    code: 'JKT-THB',
                    name: 'Thamrin',
                    address: 'Jl. Thamrin No. 12, Jakarta',
                    lat: -6.1944,
                    lng: 106.8229,
                    isMain: false,
                    openTime: '07:00',
                    closeTime: '22:00',
                    whatsappNumber: '6281234567895',
                    email: 'thamrin@chingu.com',
                },
                {
                    code: 'JKT-KBY',
                    name: 'Kebayoran',
                    address: 'Jl. Kebayoran Baru No. 78, Jakarta',
                    lat: -6.2431,
                    lng: 106.8015,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '22:00',
                    whatsappNumber: '6281234567896',
                    email: 'kebayoran@chingu.com',
                },
                {
                    code: 'JKT-PSD',
                    name: 'Pondok Indah',
                    address: 'Jl. Pondok Indah No. 33, Jakarta',
                    lat: -6.2756,
                    lng: 106.7823,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '22:00',
                    whatsappNumber: '6281234567897',
                    email: 'pondokindah@chingu.com',
                },
                {
                    code: 'JKT-KLN',
                    name: 'Kelapa Gading',
                    address: 'Boulevard Kelapa Gading No. 55, Jakarta',
                    lat: -6.1567,
                    lng: 106.9045,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '22:00',
                    whatsappNumber: '6281234567898',
                    email: 'kelapagading@chingu.com',
                },
            ],
        },
        {
            slug: 'chingu-laundry-bekasi',
            name: 'Chingu Laundry Bekasi',
            phone: '+622188877766',
            address: 'Jl. Ahmad Yani No. 789, Bekasi',
            city: 'Bekasi',
            lat: -6.2383,
            lng: 106.9756,
            openTime: '08:00',
            closeTime: '21:00',
            commissionRate: 0.10,
            outlets: [
                {
                    code: 'BKS-AYN',
                    name: 'Ahmad Yani',
                    address: 'Jl. Ahmad Yani No. 789, Bekasi',
                    lat: -6.2383,
                    lng: 106.9756,
                    isMain: true,
                    openTime: '08:00',
                    closeTime: '21:00',
                    whatsappNumber: '6281234567899',
                    email: 'ahmadyani@chingu.com',
                },
                {
                    code: 'BKS-SDM',
                    name: 'Summarecon Mall',
                    address: 'Summarecon Mall Bekasi, Lt. 2',
                    lat: -6.2156,
                    lng: 106.9923,
                    isMain: false,
                    openTime: '10:00',
                    closeTime: '22:00',
                    whatsappNumber: '6281234567900',
                    email: 'summarecon@chingu.com',
                },
                {
                    code: 'BKS-GRT',
                    name: 'Grand Galaxy',
                    address: 'Grand Galaxy City, Blok A',
                    lat: -6.2567,
                    lng: 106.9678,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '21:00',
                    whatsappNumber: '6281234567901',
                    email: 'grandgalaxy@chingu.com',
                },
            ],
        },
        {
            slug: 'chingu-laundry-cimahi',
            name: 'Chingu Laundry Cimahi',
            phone: '+622288899900',
            address: 'Jl. Raya Cimahi No. 321, Cimahi',
            city: 'Cimahi',
            lat: -6.8722,
            lng: 107.5428,
            openTime: '08:00',
            closeTime: '21:00',
            commissionRate: 0.08,
            outlets: [
                {
                    code: 'CMH-RYA',
                    name: 'Raya Cimahi',
                    address: 'Jl. Raya Cimahi No. 321, Cimahi',
                    lat: -6.8722,
                    lng: 107.5428,
                    isMain: true,
                    openTime: '08:00',
                    closeTime: '21:00',
                    whatsappNumber: '6281234567902',
                    email: 'rayacimahi@chingu.com',
                },
                {
                    code: 'CMH-CBR',
                    name: 'Cibabat',
                    address: 'Jl. Cibabat No. 44, Cimahi',
                    lat: -6.8856,
                    lng: 107.5345,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '20:00',
                    whatsappNumber: '6281234567903',
                    email: 'cibabat@chingu.com',
                },
            ],
        },
        {
            slug: 'chingu-laundry-semarang',
            name: 'Chingu Laundry Semarang',
            phone: '+622476543210',
            address: 'Jl. Pandanaran No. 111, Semarang',
            city: 'Semarang',
            lat: -6.9667,
            lng: 110.4167,
            openTime: '08:00',
            closeTime: '21:00',
            commissionRate: 0.10,
            outlets: [
                {
                    code: 'SMG-PND',
                    name: 'Pandanaran',
                    address: 'Jl. Pandanaran No. 111, Semarang',
                    lat: -6.9667,
                    lng: 110.4167,
                    isMain: true,
                    openTime: '08:00',
                    closeTime: '21:00',
                    whatsappNumber: '6281234567904',
                    email: 'pandanaran@chingu.com',
                },
                {
                    code: 'SMG-SMP',
                    name: 'Simpang Lima',
                    address: 'Jl. Simpang Lima No. 22, Semarang',
                    lat: -6.9876,
                    lng: 110.4123,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '21:00',
                    whatsappNumber: '6281234567905',
                    email: 'simpanglima@chingu.com',
                },
                {
                    code: 'SMG-GJH',
                    name: 'Gajahmungkur',
                    address: 'Jl. Gajahmungkur No. 88, Semarang',
                    lat: -6.9923,
                    lng: 110.4234,
                    isMain: false,
                    openTime: '08:00',
                    closeTime: '20:00',
                    whatsappNumber: '6281234567906',
                    email: 'gajahmungkur@chingu.com',
                },
            ],
        },
    ];
    const allOutlets = [];
    const allStoreAdmins = [];
    for (const storeInfo of storeData) {
        const store = await prisma.store.upsert({
            where: { slug: storeInfo.slug },
            update: {},
            create: {
                slug: storeInfo.slug,
                name: storeInfo.name,
                phone: storeInfo.phone,
                address: storeInfo.address,
                city: storeInfo.city,
                lat: storeInfo.lat,
                lng: storeInfo.lng,
                openTime: storeInfo.openTime,
                closeTime: storeInfo.closeTime,
                commissionRate: storeInfo.commissionRate,
            },
        });
        // Create StoreAdmin user
        const storeAdmin = await prisma.user.upsert({
            where: { email: `admin@${storeInfo.slug}.com` },
            update: {},
            create: {
                email: `admin@${storeInfo.slug}.com`,
                passwordHash,
                fullName: `Admin ${storeInfo.name}`,
                phone: storeInfo.phone,
                role: 'STORE_ADMIN',
                storeId: store.id,
            },
        });
        allStoreAdmins.push(storeAdmin);
        // Create outlets
        for (const outletInfo of storeInfo.outlets) {
            const outlet = await prisma.outlet.upsert({
                where: { storeId_code: { storeId: store.id, code: outletInfo.code } },
                update: {},
                create: {
                    storeId: store.id,
                    code: outletInfo.code,
                    name: outletInfo.name,
                    address: outletInfo.address,
                    lat: outletInfo.lat,
                    lng: outletInfo.lng,
                    isMain: outletInfo.isMain,
                    openTime: outletInfo.openTime,
                    closeTime: outletInfo.closeTime,
                    whatsappNumber: outletInfo.whatsappNumber,
                    email: outletInfo.email,
                },
            });
            allOutlets.push(outlet);
        }
        console.log(`✅ Store created: ${store.name} (${storeInfo.outlets.length} outlets)`);
    }
    // ============================================
    // 3. SERVICES (7 categories)
    // ============================================
    // Each service must belong to a store - assign to first store
    const firstStore = await prisma.store.findFirst({ where: { slug: 'chingu-laundry' } });
    const serviceData = [
        {
            name: 'Cuci Kering (Reguler)',
            category: 'CUCI_KERING',
            unit: 'KG',
            isPerPiece: false,
            outletIds: allOutlets.map((o) => o.id),
            metadata: { description: 'Cuci dan keringkan pakaian per kilogram' },
        },
        {
            name: 'Cuci Setrika (Reguler)',
            category: 'CUCI_SETRIKA',
            unit: 'KG',
            isPerPiece: false,
            outletIds: allOutlets.map((o) => o.id),
            metadata: { description: 'Cuci, keringkan, dan setrika pakaian per kilogram' },
        },
        {
            name: 'Setrika Saja',
            category: 'SETRIKA',
            unit: 'KG',
            isPerPiece: false,
            outletIds: allOutlets.map((o) => o.id),
            metadata: { description: 'Hanya setrika pakaian yang sudah kering per kilogram' },
        },
        {
            name: 'Cuci Bed Cover',
            category: 'BED_COVER',
            unit: 'PCS',
            isPerPiece: true,
            outletIds: allOutlets.map((o) => o.id),
            metadata: { description: 'Cuci bed cover per piece' },
        },
        {
            name: 'Cuci Selimut',
            category: 'SELIMUT',
            unit: 'PCS',
            isPerPiece: true,
            outletIds: allOutlets.map((o) => o.id),
            metadata: { description: 'Cuci selimut per piece' },
        },
        {
            name: 'Dry Cleaning',
            category: 'DRY_CLEANING',
            unit: 'PCS',
            isPerPiece: true,
            outletIds: allOutlets.map((o) => o.id),
            metadata: { description: 'Dry cleaning untuk pakaian khusus per piece' },
        },
        {
            name: 'Laundry Kilat (Express)',
            category: 'EXPRESS',
            unit: 'KG',
            isPerPiece: false,
            outletIds: allOutlets.map((o) => o.id),
            metadata: { description: 'Layanan kilat 6 jam per kilogram' },
        },
    ];
    const createdServices = [];
    for (const svc of serviceData) {
        const service = await prisma.service.upsert({
            where: { id: `svc-${(0, utils_1.slugify)(svc.name)}` },
            update: {},
            create: {
                id: `svc-${(0, utils_1.slugify)(svc.name)}`,
                storeId: firstStore.id,
                name: svc.name,
                category: svc.category,
                unit: svc.unit,
                isPerPiece: svc.isPerPiece,
                outletIds: JSON.stringify(svc.outletIds),
                metadata: svc.metadata,
            },
        });
        createdServices.push(service);
    }
    console.log(`✅ Services created: ${createdServices.length}`);
    // ============================================
    // 4. PRICING RULES (4 tiers per service per outlet)
    // ============================================
    // Pricing matrix from REA analysis (chingu-laundry.com)
    // Prices in IDR
    const pricingMatrix = {
        'CUCI_KERING': { pricePerKg: 7000, pricePerPiece: 0, minQty: 2 },
        'CUCI_SETRIKA': { pricePerKg: 9000, pricePerPiece: 0, minQty: 2 },
        'SETRIKA': { pricePerKg: 4000, pricePerPiece: 0, minQty: 2 },
        'BED_COVER': { pricePerKg: 0, pricePerPiece: 25000, minQty: 1 },
        'SELIMUT': { pricePerKg: 0, pricePerPiece: 20000, minQty: 1 },
        'DRY_CLEANING': { pricePerKg: 0, pricePerPiece: 35000, minQty: 1 },
        'EXPRESS': { pricePerKg: 15000, pricePerPiece: 0, minQty: 2 },
    };
    // Tier multipliers: REGULER=1.0, ONE_DAY=1.5, EXPRESS=2.0, QUICK=2.5
    const tierMultipliers = {
        REGULER: 1.0,
        ONE_DAY: 1.5,
        EXPRESS: 2.0,
        QUICK: 2.5,
    };
    let pricingCount = 0;
    for (const outlet of allOutlets) {
        for (const service of createdServices) {
            const basePrice = pricingMatrix[service.category];
            if (!basePrice)
                continue;
            for (const [tier, multiplier] of Object.entries(tierMultipliers)) {
                const pricePerKg = basePrice.pricePerKg > 0 ? Math.round(basePrice.pricePerKg * multiplier) : null;
                const pricePerPiece = basePrice.pricePerPiece > 0 ? Math.round(basePrice.pricePerPiece * multiplier) : null;
                await prisma.pricingRule.upsert({
                    where: {
                        outletId_serviceId_effectiveFrom: {
                            outletId: outlet.id,
                            serviceId: service.id,
                            effectiveFrom: new Date('2024-01-01'),
                        },
                    },
                    update: {},
                    create: {
                        storeId: outlet.storeId,
                        outletId: outlet.id,
                        serviceId: service.id,
                        pricePerKg,
                        pricePerPiece,
                        minQty: basePrice.minQty,
                        effectiveFrom: new Date('2024-01-01'),
                        metadata: { tier },
                    },
                });
                pricingCount++;
            }
        }
    }
    console.log(`✅ Pricing rules created: ${pricingCount} (${allOutlets.length} outlets × ${createdServices.length} services × 4 tiers)`);
    // ============================================
    // 5. COURIERS
    // ============================================
    const courierNames = [
        'Budi Santoso',
        'Ahmad Fauzi',
        'Siti Rahma',
        'Dedi Kurniawan',
        'Rina Wulandari',
        'Agus Prasetyo',
        'Dewi Sartika',
        'Rudi Hartono',
        'Maya Indah',
        'Bambang Widodo',
    ];
    const couriers = [];
    for (let i = 0; i < courierNames.length; i++) {
        const outlet = allOutlets[i % allOutlets.length];
        const courier = await prisma.user.upsert({
            where: { email: `courier${i + 1}@laundryapp.com` },
            update: {},
            create: {
                email: `courier${i + 1}@laundryapp.com`,
                passwordHash,
                fullName: courierNames[i],
                phone: `+62812345679${10 + i}`,
                role: 'COURIER',
                storeId: outlet.storeId,
            },
        });
        couriers.push(courier);
    }
    console.log(`✅ Couriers created: ${couriers.length}`);
    // ============================================
    // 6. CUSTOMERS
    // ============================================
    const customerNames = [
        { name: 'Andi Wijaya', phone: '+6281111111111', address: 'Jl. Merdeka No. 10, Bandung', lat: -6.9123, lng: 107.6101 },
        { name: 'Sari Dewi', phone: '+6281111111112', address: 'Jl. Asia Afrika No. 25, Bandung', lat: -6.9212, lng: 107.6078 },
        { name: 'Bambang Sutrisno', phone: '+6281111111113', address: 'Jl. Sudirman No. 50, Jakarta', lat: -6.2101, lng: 106.8462 },
        { name: 'Lestari Putri', phone: '+6281111111114', address: 'Jl. Thamrin No. 5, Jakarta', lat: -6.1952, lng: 106.8234 },
        { name: 'Rudi Hermawan', phone: '+6281111111115', address: 'Jl. Ahmad Yani No. 100, Bekasi', lat: -6.2401, lng: 106.9772 },
        { name: 'Maya Sari', phone: '+6281111111116', address: 'Jl. Raya Cimahi No. 55, Cimahi', lat: -6.8745, lng: 107.5441 },
        { name: 'Doni Pratama', phone: '+6281111111117', address: 'Jl. Pandanaran No. 30, Semarang', lat: -6.9689, lng: 110.4182 },
        { name: 'Fitri Handayani', phone: '+6281111111118', address: 'Jl. Cihampelas No. 200, Bandung', lat: -6.9167, lng: 107.6089 },
        { name: 'Agus Setiawan', phone: '+6281111111119', address: 'Jl. Kebayoran Baru No. 10, Jakarta', lat: -6.2452, lng: 106.8028 },
        { name: 'Nina Kusuma', phone: '+6281111111120', address: 'Jl. Simpang Lima No. 15, Semarang', lat: -6.9891, lng: 110.4135 },
    ];
    const customers = [];
    for (let i = 0; i < customerNames.length; i++) {
        const c = customerNames[i];
        const customer = await prisma.user.upsert({
            where: { email: `customer${i + 1}@laundryapp.com` },
            update: {},
            create: {
                email: `customer${i + 1}@laundryapp.com`,
                passwordHash,
                fullName: c.name,
                phone: c.phone,
                role: 'CUSTOMER',
                address: c.address,
                lat: c.lat,
                lng: c.lng,
            },
        });
        customers.push(customer);
    }
    console.log(`✅ Customers created: ${customers.length}`);
    // ============================================
    // 7. CAMPAIGNS
    // ============================================
    // Campaigns are per store
    const stores = await prisma.store.findMany();
    for (const store of stores) {
        const campaignData = [
            {
                code: 'WELCOME10',
                name: 'Welcome Discount 10%',
                discountType: 'PERCENTAGE',
                discountValue: 10,
                minOrderAmount: 50000,
                maxDiscountAmount: 25000,
                validFrom: new Date('2024-01-01'),
                validUntil: new Date('2025-12-31'),
                usageLimit: 1,
                applicableOutletIds: allOutlets.filter((o) => o.storeId === store.id).map((o) => o.id),
                applicableServiceIds: createdServices.map((s) => s.id),
                isActive: true,
            },
            {
                code: 'HEMAT50K',
                name: 'Hemat 50K',
                discountType: 'FIXED',
                discountValue: 50000,
                minOrderAmount: 200000,
                maxDiscountAmount: 50000,
                validFrom: new Date('2024-01-01'),
                validUntil: new Date('2025-12-31'),
                usageLimit: 5,
                applicableOutletIds: allOutlets.filter((o) => o.storeId === store.id).map((o) => o.id),
                applicableServiceIds: createdServices.map((s) => s.id),
                isActive: true,
            },
            {
                code: 'EXPRESS20',
                name: 'Express 20%',
                discountType: 'PERCENTAGE',
                discountValue: 20,
                minOrderAmount: 75000,
                maxDiscountAmount: 30000,
                validFrom: new Date('2024-01-01'),
                validUntil: new Date('2025-12-31'),
                usageLimit: 3,
                applicableOutletIds: allOutlets.filter((o) => o.storeId === store.id).map((o) => o.id),
                applicableServiceIds: createdServices.filter((s) => s.category === 'EXPRESS').map((s) => s.id),
                isActive: true,
            },
        ];
        for (const camp of campaignData) {
            await prisma.campaign.upsert({
                where: { storeId_code: { storeId: store.id, code: camp.code } },
                update: {},
                create: {
                    storeId: store.id,
                    ...camp,
                    applicableOutletIds: JSON.stringify(camp.applicableOutletIds),
                    applicableServiceIds: JSON.stringify(camp.applicableServiceIds),
                },
            });
        }
    }
    console.log(`✅ Campaigns created: ${stores.length * 3} (3 per store)`);
    console.log('\n🎉 Database seed completed successfully!');
    console.log('\n📋 Test Accounts:');
    console.log('  Platform Admin: admin@laundryapp.com / password123');
    console.log('  Store Admins: admin@chingu-laundry.com / password123 (and similar for other stores)');
    console.log('  Couriers: courier1@laundryapp.com / password123 ... courier10@laundryapp.com / password123');
    console.log('  Customers: customer1@laundryapp.com / password123 ... customer10@laundryapp.com / password123');
}
main()
    .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map