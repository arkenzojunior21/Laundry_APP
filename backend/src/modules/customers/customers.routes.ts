import { Router } from 'express';
import { customerController } from './customers.controller';
import { authMiddleware, requireRole, requireStoreAccess } from '@shared/middleware';
import { validate } from '@shared/validate';
import { updateCustomerProfileSchema, customerQuerySchema } from './customers.validation';
import { schemas } from '@shared/validate';

const router = Router();

router.use(authMiddleware as any);

// CUSTOMER routes
router.get('/profile', requireRole('CUSTOMER') as any, customerController.getProfile as any);
router.patch('/profile', requireRole('CUSTOMER') as any, validate(updateCustomerProfileSchema), customerController.updateProfile as any);
router.get('/orders', requireRole('CUSTOMER') as any, validate(customerQuerySchema), customerController.getOrderHistory as any);
router.get('/addresses', requireRole('CUSTOMER') as any, customerController.getAddresses as any);

// STORE ADMIN routes
router.get(
  '/store/customers',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(customerQuerySchema),
  customerController.getStoreCustomers as any
);

export default router;