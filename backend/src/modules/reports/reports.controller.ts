import { Request, Response } from 'express';
import { reportService } from './reports.service';
import { AppError } from '@shared/errors';

export class ReportController {
  getDailySummary = async (req: Request, res: Response) => {
    const storeId = req.user!.role === 'PLATFORM_ADMIN'
      ? req.query.storeId as string
      : req.user!.storeId;

    const result = await reportService.getDailySummary({
      storeId,
      outletId: req.query.outletId as string,
      startDate: new Date(req.query.startDate as string),
      endDate: new Date(req.query.endDate as string),
      groupBy: (req.query.groupBy as 'day' | 'week' | 'month') || 'day',
    });
    res.json({ success: true, data: result });
  };

  getRevenueByService = async (req: Request, res: Response) => {
    const storeId = req.user!.role === 'PLATFORM_ADMIN'
      ? req.query.storeId as string
      : req.user!.storeId;

    const result = await reportService.getRevenueByService({
      storeId,
      outletId: req.query.outletId as string,
      startDate: new Date(req.query.startDate as string),
      endDate: new Date(req.query.endDate as string),
    });
    res.json({ success: true, data: result });
  };

  getRevenueByOutlet = async (req: Request, res: Response) => {
    const storeId = req.user!.role === 'PLATFORM_ADMIN'
      ? req.query.storeId as string
      : req.user!.storeId;

    const result = await reportService.getRevenueByOutlet({
      storeId,
      startDate: new Date(req.query.startDate as string),
      endDate: new Date(req.query.endDate as string),
    });
    res.json({ success: true, data: result });
  };

  getStatusDistribution = async (req: Request, res: Response) => {
    const storeId = req.user!.role === 'PLATFORM_ADMIN'
      ? req.query.storeId as string
      : req.user!.storeId;

    const result = await reportService.getStatusDistribution({
      storeId,
      outletId: req.query.outletId as string,
      startDate: new Date(req.query.startDate as string),
      endDate: new Date(req.query.endDate as string),
    });
    res.json({ success: true, data: result });
  };

  getTopCustomers = async (req: Request, res: Response) => {
    const storeId = req.user!.role === 'PLATFORM_ADMIN'
      ? req.query.storeId as string
      : req.user!.storeId;

    const result = await reportService.getTopCustomers({
      storeId,
      startDate: new Date(req.query.startDate as string),
      endDate: new Date(req.query.endDate as string),
      limit: Number(req.query.limit) || 10,
    });
    res.json({ success: true, data: result });
  };

  // PlatformAdmin only
  getPlatformAnalytics = async (req: Request, res: Response) => {
    if (req.user!.role !== 'PLATFORM_ADMIN') {
      throw new AppError('Platform admin access required', 403, 'FORBIDDEN');
    }

    const result = await reportService.getPlatformAnalytics({
      startDate: new Date(req.query.startDate as string),
      endDate: new Date(req.query.endDate as string),
    });
    res.json({ success: true, data: result });
  };
}

export const reportController = new ReportController();