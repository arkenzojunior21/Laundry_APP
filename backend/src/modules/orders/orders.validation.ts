import { z } from 'zod';
import { schemas } from '@shared/validate';

export const createOrderSchema = z.object({
  body: z.object({
    outletId: z.string().cuid(),
    pricingTier: z.enum(['REGULER', 'ONE_DAY', 'EXPRESS', 'QUICK']),
    items: z.array(
      z.object({
        serviceId: z.string().cuid(),
        qty: z.number().int().positive(),
        weightKg: z.number().positive().optional(),
      })
    ).min(1),
    notes: z.string().optional(),
    deliveryAddress: z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      address: z.string().min(5).max(200),
    }).optional(),
  }),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({
    status: z.enum(['BARU', 'DIPROSES', 'SELESAI', 'DIAMBIL', 'BATAL']),
    notes: z.string().optional(),
  }),
});

export const orderQuerySchema = z.object({
  query: z.object({
    status: z.enum(['BARU', 'DIPROSES', 'SELESAI', 'DIAMBIL', 'BATAL']).optional(),
    outletId: z.string().cuid().optional(),
    startDate: z.coerce.date().optional(),
    endDate: z.coerce.date().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});

export const assignCourierSchema = z.object({
  body: z.object({
    courierId: z.string().cuid(),
  }),
});