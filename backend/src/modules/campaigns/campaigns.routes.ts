import { Router } from 'express';
import { campaignController } from './campaigns.controller';
import { authMiddleware, requireRole, requireStoreAccess } from '@shared/middleware';
import { validate } from '@shared/validate';
import {
  createCampaignSchema,
  updateCampaignSchema,
  validateCampaignSchema,
  campaignQuerySchema,
} from './campaigns.validation';
import { schemas } from '@shared/validate';

const router = Router();

router.use(authMiddleware as any);

// STORE ADMIN routes
router.get(
  '/',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(campaignQuerySchema),
  campaignController.getCampaigns as any
);

router.get(
  '/:campaignId',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(schemas.idParam.extend({ campaignId: schemas.idParam.shape.id })),
  campaignController.getCampaignById as any
);

router.post(
  '/',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(createCampaignSchema),
  campaignController.createCampaign as any
);

router.patch(
  '/:campaignId',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(updateCampaignSchema),
  campaignController.updateCampaign as any
);

router.delete(
  '/:campaignId',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(schemas.idParam.extend({ campaignId: schemas.idParam.shape.id })),
  campaignController.deleteCampaign as any
);

router.post(
  '/validate',
  requireRole('CUSTOMER', 'STORE_ADMIN') as any,
  validate(validateCampaignSchema),
  campaignController.validateCampaign as any
);

// PLATFORM ADMIN routes
router.get(
  '/admin/all',
  requireRole('PLATFORM_ADMIN') as any,
  validate(campaignQuerySchema),
  campaignController.getCampaigns as any
);

export default router;