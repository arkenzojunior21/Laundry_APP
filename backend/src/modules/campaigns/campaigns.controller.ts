import { Request, Response } from 'express';
import { campaignService } from './campaigns.service';
import { AppError } from '@shared/errors';

export class CampaignController {
  getCampaigns = async (req: Request, res: Response) => {
    const storeId = req.user!.role === 'PLATFORM_ADMIN'
      ? req.query.storeId as string
      : req.user!.storeId!;

    const result = await campaignService.getCampaigns(storeId, {
      isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
      sortBy: req.query.sortBy as string,
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
    });
    res.json({ success: true, ...result });
  };

  getCampaignById = async (req: Request, res: Response) => {
    const campaign = await campaignService.getCampaignById(req.params.campaignId);
    res.json({ success: true, data: campaign });
  };

  createCampaign = async (req: Request, res: Response) => {
    const storeId = req.user!.role === 'PLATFORM_ADMIN'
      ? req.body.storeId
      : req.user!.storeId!;

    if (!storeId) throw new AppError('Store ID required', 400, 'STORE_ID_REQUIRED');

    const campaign = await campaignService.createCampaign(storeId, req.body);
    res.status(201).json({ success: true, data: campaign });
  };

  updateCampaign = async (req: Request, res: Response) => {
    const campaign = await campaignService.updateCampaign(req.params.campaignId, req.body);
    res.json({ success: true, data: campaign });
  };

  deleteCampaign = async (req: Request, res: Response) => {
    await campaignService.deleteCampaign(req.params.campaignId);
    res.json({ success: true, message: 'Campaign deleted' });
  };

  validateCampaign = async (req: Request, res: Response) => {
    const storeId = req.user!.role === 'PLATFORM_ADMIN'
      ? req.body.storeId
      : req.user!.storeId!;

    if (!storeId) throw new AppError('Store ID required', 400, 'STORE_ID_REQUIRED');

    const result = await campaignService.validateCampaign({
      ...req.body,
      storeId,
      userId: req.user!.id,
    });
    res.json({ success: true, data: result });
  };
}

export const campaignController = new CampaignController();