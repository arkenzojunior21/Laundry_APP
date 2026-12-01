import { Router } from 'express';
import { reportController } from './reports.controller';
import { authMiddleware, requireRole, requireStoreAccess } from '@shared/middleware';
import { validate } from '@shared/validate';
import { reportQuerySchema, revenueReportQuerySchema } from './reports.validation';
import { schemas } from '@shared/validate';

const router = Router();

router.use(authMiddleware as any);

// STORE ADMIN routes
router.get(
  '/daily-summary',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(reportQuerySchema),
  reportController.getDailySummary as any
);

router.get(
  '/revenue-by-service',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(revenueReportQuerySchema),
  reportController.getRevenueByService as any
);

router.get(
  '/revenue-by-outlet',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(revenueReportQuerySchema),
  reportController.getRevenueByOutlet as any
);

router.get(
  '/status-distribution',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(reportQuerySchema),
  reportController.getStatusDistribution as any
);

router.get(
  '/top-customers',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(reportQuerySchema),
  reportController.getTopCustomers as any
);

// PLATFORM ADMIN routes
router.get(
  '/platform/analytics',
  requireRole('PLATFORM_ADMIN') as any,
  validate(revenueReportQuerySchema),
  reportController.getPlatformAnalytics as any
);

export default router;