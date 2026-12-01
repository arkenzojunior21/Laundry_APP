import { z } from 'zod';
import { schemas } from '@shared/validate';

export const createCampaignSchema = z.object({
  body: z.object({
    code: z.string().min(3).max(30).regex(/^[A-Z0-9-]+$/),
    name: z.string().min(2).max(100),
    discountType: z.enum(['PERCENTAGE', 'FIXED']),
    discountValue: z.number().positive(),
    minOrderAmount: z.number().positive().optional(),
    maxDiscountAmount: z.number().positive().optional(),
    validFrom: z.coerce.date(),
    validUntil: z.coerce.date(),
    usageLimit: z.number().int().positive().default(1),
    applicableOutletIds: z.array(z.string().cuid()).optional(),
    applicableServiceIds: z.array(z.string().cuid()).optional(),
  }),
});

export const updateCampaignSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    discountType: z.enum(['PERCENTAGE', 'FIXED']).optional(),
    discountValue: z.number().positive().optional(),
    minOrderAmount: z.number().positive().optional(),
    maxDiscountAmount: z.number().positive().optional(),
    validFrom: z.coerce.date().optional(),
    validUntil: z.coerce.date().optional(),
    usageLimit: z.number().int().positive().optional(),
    isActive: z.boolean().optional(),
    applicableOutletIds: z.array(z.string().cuid()).optional(),
    applicableServiceIds: z.array(z.string().cuid()).optional(),
  }),
});

export const validateCampaignSchema = z.object({
  body: z.object({
    code: z.string(),
    orderAmount: z.number().positive(),
    outletId: z.string().cuid().optional(),
    serviceIds: z.array(z.string().cuid()).optional(),
  }),
});

export const campaignQuerySchema = z.object({
  query: z.object({
    isActive: z.coerce.boolean().optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
    sortBy: z.string().optional(),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});