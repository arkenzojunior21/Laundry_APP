import { Request, Response } from 'express';
import { customerService } from './customers.service';
import { AppError } from '@shared/errors';

export class CustomerController {
  getProfile = async (req: Request, res: Response) => {
    const profile = await customerService.getProfile(req.user!.id);
    res.json({ success: true, data: profile });
  };

  updateProfile = async (req: Request, res: Response) => {
    const profile = await customerService.updateProfile(req.user!.id, req.body);
    res.json({ success: true, data: profile });
  };

  getOrderHistory = async (req: Request, res: Response) => {
    const result = await customerService.getOrderHistory(req.user!.id, {
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
      sortBy: req.query.sortBy as string,
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
    });
    res.json({ success: true, ...result });
  };

  getAddresses = async (req: Request, res: Response) => {
    const addresses = await customerService.getAddresses(req.user!.id);
    res.json({ success: true, data: addresses });
  };

  // Store admin
  getStoreCustomers = async (req: Request, res: Response) => {
    const storeId = req.user!.role === 'PLATFORM_ADMIN'
      ? req.query.storeId as string
      : req.user!.storeId!;

    if (!storeId) throw new AppError('Store ID required', 400, 'STORE_ID_REQUIRED');

    const result = await customerService.getStoreCustomers(storeId, {
      search: req.query.search as string,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
      sortBy: req.query.sortBy as string,
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
    });
    res.json({ success: true, ...result });
  };
}

export const customerController = new CustomerController();