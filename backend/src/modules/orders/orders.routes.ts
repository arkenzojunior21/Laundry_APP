import { Router } from 'express';
import { orderController } from './orders.controller';
import { authMiddleware, requireRole, requireStoreAccess } from '@shared/middleware';
import { validate } from '@shared/validate';
import {
  createOrderSchema,
  updateOrderStatusSchema,
  orderQuerySchema,
  assignCourierSchema,
} from './orders.validation';
import { schemas } from '@shared/validate';

const router = Router();

// All routes require authentication
router.use(authMiddleware as any);

// CUSTOMER routes
router.post(
  '/',
  requireRole('CUSTOMER') as any,
  validate(createOrderSchema),
  orderController.createOrder as any
);

router.get(
  '/my-orders',
  requireRole('CUSTOMER') as any,
  validate(orderQuerySchema),
  orderController.getOrders as any
);

router.get(
  '/:orderId',
  validate(schemas.orderIdParam),
  orderController.getOrderById as any
);

// STORE ADMIN routes
router.get(
  '/store/orders',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(orderQuerySchema),
  orderController.getOrders as any
);

router.patch(
  '/:orderId/status',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(updateOrderStatusSchema),
  orderController.updateStatus as any
);

router.post(
  '/:orderId/assign-courier',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(assignCourierSchema),
  orderController.assignCourier as any
);

router.get(
  '/:orderId/history',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(schemas.orderIdParam),
  orderController.getStatusHistory as any
);

router.post(
  '/:orderId/whatsapp',
  requireStoreAccess as any,
  requireRole('STORE_ADMIN', 'PLATFORM_ADMIN') as any,
  validate(schemas.orderIdParam),
  orderController.sendWhatsAppNotification as any
);

// COURIER routes
router.get(
  '/courier/assigned',
  requireRole('COURIER') as any,
  validate(orderQuerySchema),
  orderController.getOrders as any
);

router.patch(
  '/:orderId/courier-status',
  requireRole('COURIER') as any,
  validate(updateOrderStatusSchema),
  orderController.updateStatus as any
);

// PLATFORM ADMIN routes
router.get(
  '/admin/all',
  requireRole('PLATFORM_ADMIN') as any,
  validate(orderQuerySchema),
  orderController.getOrders as any
);

export default router;