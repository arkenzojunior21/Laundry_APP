import prisma from '@shared/prisma';
import { AppError } from '@shared/errors';
import { calculateDistance, slugify, safeJsonParse } from '@shared/utils';

export interface StoreWithDistance {
  id: string;
  slug: string;
  name: string;
  logoUrl: string | null;
  phone: string;
  address: string;
  city: string;
  lat: number;
  lng: number;
  openTime: string;
  closeTime: string;
  isActive: boolean;
  commissionRate: number;
  distanceKm?: number;
  outlets?: Array<{
    id: string;
    code: string;
    name: string;
    address: string;
    lat: number;
    lng: number;
    isMain: boolean;
    openTime: string;
    closeTime: string;
    whatsappNumber: string | null;
  }>;
  services?: Array<{
    id: string;
    name: string;
    category: string;
    unit: string;
    isPerPiece: boolean;
    outletIds: string[];
    metadata: any;
  }>;
}

export class StoreService {
  /**
   * Get stores with optional geo-filtering and distance sorting
   */
  async getStores(params: {
    city?: string;
    lat?: number;
    lng?: number;
    radiusKm?: number;
    isActive?: boolean;
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { city, lat, lng, radiusKm = 10, isActive, page, limit, sortBy, sortOrder = 'desc' } = params;

    const where: any = {};
    if (city) where.city = city;
    if (isActive !== undefined) where.isActive = isActive;

    const [stores, total] = await Promise.all([
      prisma.store.findMany({
        where,
        include: {
          outlets: {
            where: { isActive: true },
            select: {
              id: true,
              code: true,
              name: true,
              address: true,
              lat: true,
              lng: true,
              isMain: true,
              openTime: true,
              closeTime: true,
              whatsappNumber: true,
            },
          },
          services: {
            select: {
              id: true,
              name: true,
              category: true,
              unit: true,
              isPerPiece: true,
              outletIds: true,
              metadata: true,
            },
          },
        },
        orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.store.count({ where }),
    ]);

    // Parse outletIds from JSON string to array for each service
    const storesWithParsedServices = stores.map((store: any) => ({
      ...store,
      services: store.services.map((service: any) => ({
        ...service,
        outletIds: safeJsonParse<string[]>(service.outletIds, []),
      })),
    }));

    // Add distance if coordinates provided
    let storesWithDistance: StoreWithDistance[] = storesWithParsedServices as StoreWithDistance[];
    if (lat !== undefined && lng !== undefined) {
      storesWithDistance = storesWithParsedServices
        .map((store: any) => ({
          ...store,
          distanceKm: calculateDistance(lat, lng, store.lat, store.lng) / 1000,
        }))
        .filter((store) => (store.distanceKm || 0) <= radiusKm)
        .sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
    }

    return {
      data: storesWithDistance,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get single store by ID
   */
  async getStoreById(id: string) {
    const store = await prisma.store.findUnique({
      where: { id },
      include: {
        outlets: true,
        services: true,
        pricings: {
          include: { service: true, outlet: true },
          orderBy: { effectiveFrom: 'desc' },
        },
      },
    });
    if (!store) throw new AppError('Store not found', 404, 'STORE_NOT_FOUND');
    return store;
  }

  /**
   * Get store by slug (public)
   */
  async getStoreBySlug(slug: string) {
    const store = await prisma.store.findUnique({
      where: { slug, isActive: true },
      include: {
        outlets: { where: { isActive: true } },
        services: { where: { outletIds: { not: '[]' } } },
        pricings: {
          where: {
            effectiveFrom: { lte: new Date() },
            OR: [{ effectiveTo: null }, { effectiveTo: { gte: new Date() } }],
          },
          include: { service: true, outlet: true },
        },
      },
    });
    if (!store) throw new AppError('Store not found', 404, 'STORE_NOT_FOUND');
    return store;
  }

  /**
   * Create store (PlatformAdmin only)
   */
  async createStore(data: {
    slug: string;
    name: string;
    logoUrl?: string;
    phone: string;
    address: string;
    city: string;
    lat: number;
    lng: number;
    openTime: string;
    closeTime: string;
    commissionRate?: number;
  }) {
    const existing = await prisma.store.findUnique({ where: { slug: data.slug } });
    if (existing) throw new AppError('Slug already taken', 409, 'SLUG_TAKEN');

    return prisma.store.create({
      data: {
        ...data,
        slug: slugify(data.slug),
      },
    });
  }

  /**
   * Update store
   */
  async updateStore(id: string, data: Partial<{
    name: string;
    logoUrl: string;
    phone: string;
    address: string;
    city: string;
    lat: number;
    lng: number;
    openTime: string;
    closeTime: string;
    isActive: boolean;
    commissionRate: number;
    settings: Record<string, any>;
  }>) {
    const store = await prisma.store.findUnique({ where: { id } });
    if (!store) throw new AppError('Store not found', 404, 'STORE_NOT_FOUND');

    return prisma.store.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete store
   */
  async deleteStore(id: string) {
    await prisma.store.delete({ where: { id } });
    return { success: true };
  }

  // OUTLET METHODS

  /**
   * Create outlet for store
   */
  async createOutlet(storeId: string, data: {
    code: string;
    name: string;
    address: string;
    lat: number;
    lng: number;
    isMain?: boolean;
    openTime: string;
    closeTime: string;
    whatsappNumber?: string;
    email?: string;
  }) {
    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) throw new AppError('Store not found', 404, 'STORE_NOT_FOUND');

    const existing = await prisma.outlet.findFirst({
      where: { storeId, code: data.code },
    });
    if (existing) throw new AppError('Outlet code already exists in this store', 409, 'CODE_EXISTS');

    // If isMain, unset other main outlets
    if (data.isMain) {
      await prisma.outlet.updateMany({
        where: { storeId, isMain: true },
        data: { isMain: false },
      });
    }

    return prisma.outlet.create({
      data: { ...data, storeId },
    });
  }

  /**
   * Update outlet
   */
  async updateOutlet(outletId: string, data: Partial<{
    name: string;
    address: string;
    lat: number;
    lng: number;
    isMain: boolean;
    openTime: string;
    closeTime: string;
    whatsappNumber: string;
    email: string;
    settings: Record<string, any>;
  }>) {
    const outlet = await prisma.outlet.findUnique({ where: { id: outletId } });
    if (!outlet) throw new AppError('Outlet not found', 404, 'OUTLET_NOT_FOUND');

    // If setting as main, unset others
    if (data.isMain) {
      await prisma.outlet.updateMany({
        where: { storeId: outlet.storeId, isMain: true, NOT: { id: outletId } },
        data: { isMain: false },
      });
    }

    return prisma.outlet.update({
      where: { id: outletId },
      data,
    });
  }

  /**
   * Delete outlet
   */
  async deleteOutlet(outletId: string) {
    await prisma.outlet.delete({ where: { id: outletId } });
    return { success: true };
  }

  // SERVICE METHODS

  /**
   * Create service for store
   */
  async createService(storeId: string, data: {
    name: string;
    category: string;
    unit: 'KG' | 'PCS' | 'LITER';
    isPerPiece?: boolean;
    outletIds?: string[];
    metadata?: Record<string, any>;
  }) {
    const store = await prisma.store.findUnique({ where: { id: storeId } });
    if (!store) throw new AppError('Store not found', 404, 'STORE_NOT_FOUND');

    return prisma.service.create({
      data: {
        ...data,
        storeId,
        outletIds: JSON.stringify(data.outletIds || []),
      },
    });
  }

  /**
   * Update service
   */
  async updateService(serviceId: string, data: Partial<{
    name: string;
    category: string;
    unit: 'KG' | 'PCS' | 'LITER';
    isPerPiece: boolean;
    outletIds: string[];
    metadata: Record<string, any>;
  }>) {
    const service = await prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) throw new AppError('Service not found', 404, 'SERVICE_NOT_FOUND');

    return prisma.service.update({
      where: { id: serviceId },
      data: {
        ...data,
        outletIds: data.outletIds ? JSON.stringify(data.outletIds) : undefined,
      },
    });
  }

  /**
   * Delete service
   */
  async deleteService(serviceId: string) {
    await prisma.service.delete({ where: { id: serviceId } });
    return { success: true };
  }

  // PRICING METHODS

  /**
   * Create pricing rule
   */
  async createPricing(data: {
    storeId: string;
    outletId: string;
    serviceId: string;
    effectiveFrom?: Date;
    effectiveTo?: Date;
    pricePerKg?: number;
    pricePerPiece?: number;
    minQty?: number;
    metadata?: Record<string, any>;
  }) {
    // Verify outlet and service belong to store
    const [outlet, service] = await Promise.all([
      prisma.outlet.findFirst({ where: { id: data.outletId, storeId: data.storeId } }),
      prisma.service.findFirst({ where: { id: data.serviceId, storeId: data.storeId } }),
    ]);
    if (!outlet) throw new AppError('Outlet not found in this store', 404, 'OUTLET_NOT_FOUND');
    if (!service) throw new AppError('Service not found in this store', 404, 'SERVICE_NOT_FOUND');

    return prisma.pricingRule.create({
      data,
      include: { service: true, outlet: true },
    });
  }

  /**
   * Update pricing rule
   */
  async updatePricing(pricingId: string, data: Partial<{
    effectiveFrom: Date;
    effectiveTo: Date;
    pricePerKg: number;
    pricePerPiece: number;
    minQty: number;
    metadata: Record<string, any>;
  }>) {
    return prisma.pricingRule.update({
      where: { id: pricingId },
      data,
      include: { service: true, outlet: true },
    });
  }

  /**
   * Delete pricing rule
   */
  async deletePricing(pricingId: string) {
    await prisma.pricingRule.delete({ where: { id: pricingId } });
    return { success: true };
  }

  /**
   * Get pricing matrix for store (for admin)
   */
  async getPricingMatrix(storeId: string) {
    const [outlets, services, pricings] = await Promise.all([
      prisma.outlet.findMany({ where: { storeId } }),
      prisma.service.findMany({ where: { storeId } }),
      prisma.pricingRule.findMany({
        where: { storeId },
        include: { service: true, outlet: true },
      }),
    ]);

    // Build matrix
    const matrix: Record<string, Record<string, any>> = {};
    for (const pricing of pricings) {
      if (!matrix[pricing.serviceId]) matrix[pricing.serviceId] = {};
      matrix[pricing.serviceId][pricing.outletId] = {
        id: pricing.id,
        pricePerKg: pricing.pricePerKg,
        pricePerPiece: pricing.pricePerPiece,
        minQty: pricing.minQty,
        effectiveFrom: pricing.effectiveFrom,
        effectiveTo: pricing.effectiveTo,
      };
    }

    return { outlets, services, matrix };
  }
}

export const storeService = new StoreService();