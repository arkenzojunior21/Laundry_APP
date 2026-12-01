import { Request, Response } from 'express';
import { storeService } from './stores.service';
import { AppError } from '@shared/errors';

export class StoreController {
  // PUBLIC ENDPOINTS

  getStores = async (req: Request, res: Response) => {
    const result = await storeService.getStores({
      city: req.query.city as string,
      lat: req.query.lat ? Number(req.query.lat) : undefined,
      lng: req.query.lng ? Number(req.query.lng) : undefined,
      radiusKm: req.query.radiusKm ? Number(req.query.radiusKm) : 10,
      isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
      sortBy: req.query.sortBy as string,
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
    });
    res.json({ success: true, ...result });
  };

  getStoreBySlug = async (req: Request, res: Response) => {
    const store = await storeService.getStoreBySlug(req.params.slug);
    res.json({ success: true, data: store });
  };

  // PLATFORM ADMIN ENDPOINTS

  getAllStores = async (req: Request, res: Response) => {
    const result = await storeService.getStores({
      city: req.query.city as string,
      isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
      sortBy: (req.query.sortBy as string) || 'createdAt',
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
    });
    res.json({ success: true, ...result });
  };

  getStoreById = async (req: Request, res: Response) => {
    const store = await storeService.getStoreById(req.params.id);
    res.json({ success: true, data: store });
  };

  createStore = async (req: Request, res: Response) => {
    const store = await storeService.createStore(req.body);
    res.status(201).json({ success: true, data: store });
  };

  updateStore = async (req: Request, res: Response) => {
    const store = await storeService.updateStore(req.params.id, req.body);
    res.json({ success: true, data: store });
  };

  deleteStore = async (req: Request, res: Response) => {
    await storeService.deleteStore(req.params.id);
    res.json({ success: true, message: 'Store deleted' });
  };

  // OUTLET ENDPOINTS

  createOutlet = async (req: Request, res: Response) => {
    const outlet = await storeService.createOutlet(req.params.storeId, req.body);
    res.status(201).json({ success: true, data: outlet });
  };

  updateOutlet = async (req: Request, res: Response) => {
    const outlet = await storeService.updateOutlet(req.params.outletId, req.body);
    res.json({ success: true, data: outlet });
  };

  deleteOutlet = async (req: Request, res: Response) => {
    await storeService.deleteOutlet(req.params.outletId);
    res.json({ success: true, message: 'Outlet deleted' });
  };

  // SERVICE ENDPOINTS

  createService = async (req: Request, res: Response) => {
    const service = await storeService.createService(req.params.storeId, req.body);
    res.status(201).json({ success: true, data: service });
  };

  updateService = async (req: Request, res: Response) => {
    const service = await storeService.updateService(req.params.serviceId, req.body);
    res.json({ success: true, data: service });
  };

  deleteService = async (req: Request, res: Response) => {
    await storeService.deleteService(req.params.serviceId);
    res.json({ success: true, message: 'Service deleted' });
  };

  // PRICING ENDPOINTS

  createPricing = async (req: Request, res: Response) => {
    const pricing = await storeService.createPricing({
      ...req.body,
      storeId: req.params.storeId,
    });
    res.status(201).json({ success: true, data: pricing });
  };

  updatePricing = async (req: Request, res: Response) => {
    const pricing = await storeService.updatePricing(req.params.pricingId, req.body);
    res.json({ success: true, data: pricing });
  };

  deletePricing = async (req: Request, res: Response) => {
    await storeService.deletePricing(req.params.pricingId);
    res.json({ success: true, message: 'Pricing deleted' });
  };

  getPricingMatrix = async (req: Request, res: Response) => {
    const matrix = await storeService.getPricingMatrix(req.params.storeId);
    res.json({ success: true, data: matrix });
  };
}

export const storeController = new StoreController();