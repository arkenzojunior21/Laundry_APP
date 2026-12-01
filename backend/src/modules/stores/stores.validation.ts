import { z } from 'zod';

export const createStoreSchema = z.object({
  body: z.object({
    slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/),
    name: z.string().min(2).max(100),
    logoUrl: z.string().url().optional(),
    phone: z.string().min(10).max(20),
    address: z.string().min(5).max(200),
    city: z.string().min(2).max(50),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    openTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
    closeTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
    commissionRate: z.number().min(0).max(100).default(0),
  }),
});

export const updateStoreSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    logoUrl: z.string().url().optional(),
    phone: z.string().min(10).max(20).optional(),
    address: z.string().min(5).max(200).optional(),
    city: z.string().min(2).max(50).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
    openTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
    closeTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
    isActive: z.boolean().optional(),
    commissionRate: z.number().min(0).max(100).optional(),
    settings: z.record(z.any()).optional(),
  }),
});

export const createOutletSchema = z.object({
  body: z.object({
    code: z.string().min(2).max(20).regex(/^[A-Z0-9-]+$/),
    name: z.string().min(2).max(100),
    address: z.string().min(5).max(200),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    isMain: z.boolean().default(false),
    openTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
    closeTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/),
    whatsappNumber: z.string().optional(),
    email: z.string().email().optional(),
  }),
});

export const updateOutletSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    address: z.string().min(5).max(200).optional(),
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
    isMain: z.boolean().optional(),
    openTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
    closeTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/).optional(),
    whatsappNumber: z.string().optional(),
    email: z.string().email().optional(),
    settings: z.record(z.any()).optional(),
  }),
});

export const createServiceSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100),
    category: z.string().min(2).max(50),
    unit: z.enum(['KG', 'PCS', 'LITER']),
    isPerPiece: z.boolean().default(false),
    outletIds: z.array(z.string().cuid()).optional(),
    metadata: z.record(z.any()).optional(),
  }),
});

export const updateServiceSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    category: z.string().min(2).max(50).optional(),
    unit: z.enum(['KG', 'PCS', 'LITER']).optional(),
    isPerPiece: z.boolean().optional(),
    outletIds: z.array(z.string().cuid()).optional(),
    metadata: z.record(z.any()).optional(),
  }),
});

export const createPricingSchema = z.object({
  body: z.object({
    outletId: z.string().cuid(),
    serviceId: z.string().cuid(),
    effectiveFrom: z.coerce.date().optional(),
    effectiveTo: z.coerce.date().optional(),
    pricePerKg: z.number().positive().optional(),
    pricePerPiece: z.number().positive().optional(),
    minQty: z.number().int().positive().default(1),
    metadata: z.record(z.any()).optional(),
  }),
});

export const updatePricingSchema = z.object({
  body: z.object({
    effectiveFrom: z.coerce.date().optional(),
    effectiveTo: z.coerce.date().optional(),
    pricePerKg: z.number().positive().optional(),
    pricePerPiece: z.number().positive().optional(),
    minQty: z.number().int().positive().optional(),
    metadata: z.record(z.any()).optional(),
  }),
});

export const storeQuerySchema = z.object({
  query: z.object({
    city: z.string().optional(),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    radiusKm: z.coerce.number().positive().max(100).default(10),
    isActive: z.coerce.boolean().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});