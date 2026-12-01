import { z } from 'zod';
import { schemas } from '@shared/validate';

export const reportQuerySchema = z.object({
  query: z.object({
    storeId: z.string().cuid().optional(),
    outletId: z.string().cuid().optional(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    groupBy: z.enum(['day', 'week', 'month']).default('day'),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(20),
  }),
});

export const revenueReportQuerySchema = z.object({
  query: z.object({
    storeId: z.string().cuid().optional(),
    outletId: z.string().cuid().optional(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    groupBy: z.enum(['day', 'week', 'month']).default('day'),
  }),
});