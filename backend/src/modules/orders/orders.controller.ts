import { Request, Response } from 'express';
import { orderService } from './orders.service';
import { AppError } from '@shared/errors';
import { generateStatusWhatsAppMessage, sendWhatsAppMessage } from '@shared/whatsapp';
import prisma from '@shared/prisma';

export class OrderController {
  createOrder = async (req: Request, res: Response) => {
    const order = await orderService.createOrder(req.user!.id, req.body);
    res.status(201).json({ success: true, data: order });
  };

  getOrderById = async (req: Request, res: Response) => {
    const order = await orderService.getOrderById(
      req.params.orderId,
      req.user!.id,
      req.user!.role,
      req.user!.storeId
    );
    res.json({ success: true, data: order });
  };

  getOrders = async (req: Request, res: Response) => {
    const result = await orderService.getOrders({
      userId: req.user!.id,
      userRole: req.user!.role,
      userStoreId: req.user!.storeId,
      status: req.query.status as string,
      outletId: req.query.outletId as string,
      startDate: req.query.startDate ? new Date(req.query.startDate as string) : undefined,
      endDate: req.query.endDate ? new Date(req.query.endDate as string) : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
      sortBy: req.query.sortBy as string,
      sortOrder: (req.query.sortOrder as 'asc' | 'desc') || 'desc',
    });
    res.json({ success: true, ...result });
  };

  updateStatus = async (req: Request, res: Response) => {
    const { status, notes } = req.body;
    const order = await orderService.updateStatus(req.params.orderId, status, req.user!.id, notes);
    res.json({ success: true, data: order });
  };

  assignCourier = async (req: Request, res: Response) => {
    const { courierId } = req.body;
    const order = await orderService.assignCourier(req.params.orderId, courierId);
    res.json({ success: true, data: order });
  };

  getStatusHistory = async (req: Request, res: Response) => {
    const history = await orderService.getStatusHistory(req.params.orderId);
    res.json({ success: true, data: history });
  };

  // Send WhatsApp notification manually
  sendWhatsAppNotification = async (req: Request, res: Response) => {
    const order = await orderService.getOrderById(
      req.params.orderId,
      req.user!.id,
      req.user!.role,
      req.user!.storeId
    );

    if (!order.outletId) {
      throw new AppError('Outlet not found for this order', 404, 'OUTLET_NOT_FOUND');
    }

    // Get outlet WhatsApp number
    const outlet = await prisma.outlet.findUnique({
      where: { id: order.outletId },
      select: { whatsappNumber: true, name: true },
    });

    if (!outlet?.whatsappNumber) {
      throw new AppError('Outlet has no WhatsApp number configured', 400, 'NO_WHATSAPP');
    }

    const message = generateStatusWhatsAppMessage(
      order.orderNumber,
      order.customerName,
      order.status,
      order.outletName,
      order.estimatedReadyAt
    );

    const { link } = await sendWhatsAppMessage(outlet.whatsappNumber, message);
    res.json({ success: true, data: { link } });
  };
}

export const orderController = new OrderController();