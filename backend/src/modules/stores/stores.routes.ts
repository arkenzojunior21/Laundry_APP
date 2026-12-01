import { Router } from 'express';
import { storeController } from './stores.controller';
import { authMiddleware, requireRole, requireStoreAccess } from '@shared/middleware';
import { validate } from '@shared/validate';
import {
  createStoreSchema,
  updateStoreSchema,
  createOutletSchema,
  updateOutletSchema,
  createServiceSchema,
  updateServiceSchema,
  createPricingSchema,
  updatePricingSchema,
  storeQuerySchema,
} from './stores.validation';
import { schemas } from '@shared/validate';

const router = Router();

// PUBLIC ROUTES
router.get('/', validate(storeQuerySchema), storeController.getStores as any);
router.get('/slug/:slug', storeController.getStoreBySlug as any);

// PROTECTED ROUTES - require authentication
router.use(authMiddleware as any);

// STORE ADMIN routes (scoped to their store)
router.get(
  '/my-store',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  storeController.getStoreById as any
);

// OUTLET routes (store admin)
router.post(
  '/:storeId/outlets',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(createOutletSchema),
  storeController.createOutlet as any
);

router.patch(
  '/outlets/:outletId',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(updateOutletSchema),
  storeController.updateOutlet as any
);

router.delete(
  '/outlets/:outletId',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(schemas.idParam),
  storeController.deleteOutlet as any
);

// SERVICE routes (store admin)
router.post(
  '/:storeId/services',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(createServiceSchema),
  storeController.createService as any
);

router.patch(
  '/services/:serviceId',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(updateServiceSchema),
  storeController.updateService as any
);

router.delete(
  '/services/:serviceId',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(schemas.idParam),
  storeController.deleteService as any
);

// PRICING routes (store admin)
router.post(
  '/:storeId/pricing',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(createPricingSchema),
  storeController.createPricing as any
);

router.patch(
  '/pricing/:pricingId',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(updatePricingSchema),
  storeController.updatePricing as any
);

router.delete(
  '/pricing/:pricingId',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(schemas.idParam),
  storeController.deletePricing as any
);

router.get(
  '/:storeId/pricing-matrix',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(schemas.storeIdParam),
  storeController.getPricingMatrix as any
);

// PLATFORM ADMIN ONLY routes
router.get(
  '/admin/all',
  requireRole('PLATFORM_ADMIN') as any,
  validate(storeQuerySchema),
  storeController.getAllStores as any
);

router.get(
  '/admin/:id',
  requireRole('PLATFORM_ADMIN') as any,
  validate(schemas.idParam),
  storeController.getStoreById as any
);

router.post(
  '/admin',
  requireRole('PLATFORM_ADMIN') as any,
  validate(createStoreSchema),
  storeController.createStore as any
);

router.patch(
  '/admin/:id',
  requireRole('PLATFORM_ADMIN') as any,
  validate(updateStoreSchema),
  storeController.updateStore as any
);

router.delete(
  '/admin/:id',
  requireRole('PLATFORM_ADMIN') as any,
  validate(schemas.idParam),
  storeController.deleteStore as any
);

export default router;