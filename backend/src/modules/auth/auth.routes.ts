import { Router } from 'express';
import { authController } from './auth.controller';
import { authMiddleware, requireRole } from '@shared/middleware';
import { validate } from '@shared/validate';
import {
  registerSchema,
  loginSchema,
  refreshSchema,
  changePasswordSchema,
  updateProfileSchema,
} from './auth.validation';

const router = Router();

// Public routes
router.post('/register', validate(registerSchema), authController.register as any);
router.post('/login', validate(loginSchema), authController.login as any);
router.post('/refresh', validate(refreshSchema), authController.refresh as any);

// Protected routes
router.use(authMiddleware as any);

router.get('/me', authController.me as any);
router.patch('/profile', validate(updateProfileSchema), authController.updateProfile as any);
router.patch('/password', validate(changePasswordSchema), authController.changePassword as any);
router.post('/logout', authController.logout as any);

// PlatformAdmin only: register StoreAdmin
router.post(
  '/register-store-admin',
  requireRole('PLATFORM_ADMIN') as any,
  validate(registerSchema),
  authController.register as any
);

export default router;