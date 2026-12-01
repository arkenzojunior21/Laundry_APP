import prisma from '@shared/prisma';
import { AppError } from '@shared/errors';
import { calculateDistance, generateOrderNumber, safeJsonParse } from '@shared/utils';
import { sendWhatsAppMessage, generateOrderWhatsAppMessage, generateStatusWhatsAppMessage } from '@shared/whatsapp';
import {
  CreateOrderInput,
  OrderOutput,
  OrderItemOutput,
  OrderStatusHistoryOutput,
  OrderStatus,
  PricingTier,
  STATUS_FLOW,
  TIER_MULTIPLIERS,
  TIER_ESTIMATED_HOURS,
} from './orders.types';

export class OrderService {
  /**
   * Create new order with pricing calculation
   */
  async createOrder(customerId: string, data: CreateOrderInput): Promise<OrderOutput> {
    // Verify outlet and get store
    const outlet = await prisma.outlet.findUnique({
      where: { id: data.outletId },
      include: { store: true },
    });
    if (!outlet) throw new AppError('Outlet not found', 404, 'OUTLET_NOT_FOUND');

    // Get customer
    const customer = await prisma.user.findUnique({
      where: { id: customerId },
    });
    if (!customer) throw new AppError('Customer not found', 404, 'CUSTOMER_NOT_FOUND');

    // Calculate pricing for each item
    const orderItems: Array<{
      serviceId: string;
      serviceName: string;
      category: string;
      unit: string;
      qty: number;
      weightKg?: number;
      unitPrice: number;
      lineTotal: number;
      pricingTier: PricingTier;
      metadata: any;
    }> = [];

    let subtotal = 0;

    for (const item of data.items) {
      // Get service
      const service = await prisma.service.findUnique({
        where: { id: item.serviceId },
      });
      if (!service) throw new AppError(`Service ${item.serviceId} not found`, 404, 'SERVICE_NOT_FOUND');

      // Verify service is available at this outlet
      const outletIds = safeJsonParse<string[]>(service.outletIds, []);
      if (!outletIds.includes(data.outletId)) {
        throw new AppError(`Service ${service.name} not available at this outlet`, 400, 'SERVICE_UNAVAILABLE');
      }

      // Get active pricing rule for this outlet + service
      const pricing = await prisma.pricingRule.findFirst({
        where: {
          outletId: data.outletId,
          serviceId: item.serviceId,
          effectiveFrom: { lte: new Date() },
          OR: [{ effectiveTo: null }, { effectiveTo: { gte: new Date() } }],
        },
        orderBy: { effectiveFrom: 'desc' },
      });

      if (!pricing) {
        throw new AppError(`No pricing found for ${service.name} at this outlet`, 400, 'PRICING_NOT_FOUND');
      }

      // Calculate unit price based on service type and pricing tier
      const tierMultiplier = TIER_MULTIPLIERS[data.pricingTier];
      let unitPrice = 0;

      if (service.isPerPiece || service.unit === 'PCS') {
        unitPrice = (pricing.pricePerPiece || 0) * tierMultiplier;
      } else {
        unitPrice = (pricing.pricePerKg || 0) * tierMultiplier;
      }

      if (unitPrice <= 0) {
        throw new AppError(`Invalid pricing for ${service.name}`, 400, 'INVALID_PRICING');
      }

      // Calculate line total
      const effectiveQty = item.weightKg ? Math.max(item.weightKg, pricing.minQty) : Math.max(item.qty, pricing.minQty);
      const lineTotal = unitPrice * effectiveQty;
      subtotal += lineTotal;

      orderItems.push({
        serviceId: item.serviceId,
        serviceName: service.name,
        category: service.category,
        unit: service.unit,
        qty: item.qty,
        weightKg: item.weightKg,
        unitPrice,
        lineTotal,
        pricingTier: data.pricingTier,
        metadata: { tierMultiplier },
      });
    }

    // Calculate delivery fee (simple distance-based for now)
    let deliveryFee = 0;
    if (data.deliveryAddress) {
      const distanceKm = calculateDistance(
        outlet.lat,
        outlet.lng,
        data.deliveryAddress.lat,
        data.deliveryAddress.lng
      ) / 1000;
      deliveryFee = Math.min(Math.max(distanceKm * 2000, 5000), 25000); // 2000/km, min 5k, max 25k
    }

    const total = subtotal + deliveryFee; // discountAmount = 0 for now

    // Estimate ready time
    const estimatedHours = TIER_ESTIMATED_HOURS[data.pricingTier];
    const estimatedReadyAt = new Date(Date.now() + estimatedHours * 60 * 60 * 1000);

    // Create order
    const orderNumber = generateOrderNumber();

    const order = await prisma.order.create({
      data: {
        orderNumber,
        storeId: outlet.storeId,
        customerId,
        outletId: data.outletId,
        status: 'BARU',
        pricingTier: data.pricingTier,
        subtotal,
        deliveryFee,
        discountAmount: 0,
        total,
        itemsJson: JSON.stringify(orderItems),
        notes: data.notes,
        estimatedReadyAt,
      },
      include: {
        store: { select: { name: true } },
        outlet: { select: { name: true, whatsappNumber: true } },
        customer: { select: { fullName: true, phone: true } },
      },
    });

    // Generate WhatsApp link
    const whatsappData = {
      orderNumber: order.orderNumber,
      customerName: order.customer.fullName,
      customerPhone: order.customer.phone || '',
      storeName: order.store.name,
      outletName: order.outlet.name,
      items: orderItems,
      subtotal,
      deliveryFee,
      discountAmount: 0,
      total,
      pricingTier: data.pricingTier,
      notes: data.notes,
      estimatedReadyAt,
    };

    const { link: whatsappLink } = await sendWhatsAppMessage(
      order.outlet.whatsappNumber || '',
      generateOrderWhatsAppMessage(whatsappData)
    );

    // Update order with WhatsApp link
    await prisma.order.update({
      where: { id: order.id },
      data: { whatsappLink },
    });

    return this.formatOrderOutput(order, orderItems, whatsappLink);
  }

  /**
   * Get order by ID with full details
   */
  async getOrderById(orderId: string, userId: string, userRole: string, userStoreId?: string): Promise<OrderOutput> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        store: { select: { name: true } },
        outlet: { select: { name: true, whatsappNumber: true } },
        customer: { select: { fullName: true, phone: true } },
        payments: true,
        statusHistory: {
          include: { changedByUser: { select: { fullName: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');

    // Authorization check
    if (userRole !== 'PLATFORM_ADMIN') {
      if (userRole === 'STORE_ADMIN' && order.storeId !== userStoreId) {
        throw new AppError('Access denied', 403, 'FORBIDDEN');
      }
      if (userRole === 'CUSTOMER' && order.customerId !== userId) {
        throw new AppError('Access denied', 403, 'FORBIDDEN');
      }
      if (userRole === 'COURIER' && order.courierId !== userId) {
        throw new AppError('Access denied', 403, 'FORBIDDEN');
      }
    }

    const items = safeJsonParse(order.itemsJson, []);
    return this.formatOrderOutput(order, items, order.whatsappLink || undefined);
  }

  /**
   * Get orders with filters
   */
  async getOrders(params: {
    userId: string;
    userRole: string;
    userStoreId?: string;
    status?: string;
    outletId?: string;
    startDate?: Date;
    endDate?: Date;
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { userId, userRole, userStoreId, status, outletId, startDate, endDate, page, limit, sortBy, sortOrder = 'desc' } = params;

    const where: any = {};

    // Role-based filtering
    if (userRole === 'CUSTOMER') {
      where.customerId = userId;
    } else if (userRole === 'STORE_ADMIN') {
      where.storeId = userStoreId;
    } else if (userRole === 'COURIER') {
      where.courierId = userId;
    }
    // PLATFORM_ADMIN sees all

    if (status) where.status = status;
    if (outletId) where.outletId = outletId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          store: { select: { name: true } },
          outlet: { select: { name: true } },
          customer: { select: { fullName: true } },
        },
        orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    const data = orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      storeId: order.storeId,
      storeName: order.store.name,
      outletId: order.outletId,
      outletName: order.outlet.name,
      customerId: order.customerId,
      customerName: order.customer.fullName,
      status: order.status,
      pricingTier: order.pricingTier,
      total: order.total,
      estimatedReadyAt: order.estimatedReadyAt,
      createdAt: order.createdAt,
    }));

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Update order status (store admin / courier)
   */
  async updateStatus(
    orderId: string,
    newStatus: OrderStatus,
    changedBy: string,
    notes?: string
  ): Promise<OrderOutput> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        store: { select: { name: true } },
        outlet: { select: { name: true, whatsappNumber: true } },
        customer: { select: { fullName: true, phone: true } },
      },
    });

    if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');

    // Validate status transition
    const allowed = STATUS_FLOW[order.status as OrderStatus] || [];
    if (!allowed.includes(newStatus)) {
      throw new AppError(`Cannot transition from ${order.status} to ${newStatus}`, 400, 'INVALID_STATUS_TRANSITION');
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      // Create status history
      await tx.orderStatusHistory.create({
        data: {
          orderId,
          fromStatus: order.status,
          toStatus: newStatus,
          changedBy,
          notes,
        },
      });

      // Update order
      const data: any = { status: newStatus };
      if (newStatus === 'SELESAI') data.completedAt = new Date();
      if (newStatus === 'BATAL') data.cancelledAt = new Date();

      const updated = await tx.order.update({
        where: { id: orderId },
        data,
        include: {
          store: { select: { name: true } },
          outlet: { select: { name: true, whatsappNumber: true } },
          customer: { select: { fullName: true, phone: true } },
        },
      });

      return updated;
    });

    // Send WhatsApp notification
    if (updatedOrder.outlet.whatsappNumber) {
      const message = generateStatusWhatsAppMessage(
        updatedOrder.orderNumber,
        updatedOrder.customer.fullName,
        newStatus,
        updatedOrder.outlet.name,
        updatedOrder.estimatedReadyAt || undefined
      );
      await sendWhatsAppMessage(updatedOrder.outlet.whatsappNumber, message);
    }

    const items = safeJsonParse(updatedOrder.itemsJson, []);
    return this.formatOrderOutput(updatedOrder, items, updatedOrder.whatsappLink || undefined);
  }

  /**
   * Assign courier to order
   */
  async assignCourier(orderId: string, courierId: string): Promise<OrderOutput> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        store: { select: { name: true } },
        outlet: { select: { name: true } },
        customer: { select: { fullName: true, phone: true } },
      },
    });

    if (!order) throw new AppError('Order not found', 404, 'ORDER_NOT_FOUND');

    const courier = await prisma.user.findUnique({
      where: { id: courierId, role: 'COURIER' },
    });
    if (!courier) throw new AppError('Courier not found', 404, 'COURIER_NOT_FOUND');

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { courierId },
      include: {
        store: { select: { name: true } },
        outlet: { select: { name: true } },
        customer: { select: { fullName: true, phone: true } },
      },
    });

    const items = safeJsonParse(updatedOrder.itemsJson, []);
    return this.formatOrderOutput(updatedOrder, items, updatedOrder.whatsappLink || undefined);
  }

  /**
   * Get order status history
   */
  async getStatusHistory(orderId: string): Promise<OrderStatusHistoryOutput[]> {
    const history = await prisma.orderStatusHistory.findMany({
      where: { orderId },
      include: { changedByUser: { select: { fullName: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return history.map((h) => ({
      id: h.id,
      orderId: h.orderId,
      fromStatus: h.fromStatus,
      toStatus: h.toStatus,
      changedBy: h.changedBy,
      changedByName: h.changedByUser.fullName,
      notes: h.notes || undefined,
      createdAt: h.createdAt,
    }));
  }

  /**
   * Format order output
   */
  private formatOrderOutput(
    order: any,
    items: any[],
    whatsappLink?: string
  ): OrderOutput {
    return {
      id: order.id,
      orderNumber: order.orderNumber,
      storeId: order.storeId,
      storeName: order.store?.name || '',
      outletId: order.outletId,
      outletName: order.outlet?.name || '',
      customerId: order.customerId,
      customerName: order.customer?.fullName || '',
      customerPhone: order.customer?.phone || '',
      status: order.status,
      pricingTier: order.pricingTier,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      discountAmount: order.discountAmount,
      total: order.total,
      items: items.map((item: any) => ({
        id: item.id || '',
        serviceId: item.serviceId,
        serviceName: item.serviceName,
        category: item.category,
        unit: item.unit,
        qty: item.qty,
        weightKg: item.weightKg,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
        pricingTier: item.pricingTier,
        metadata: item.metadata || {},
      })),
      notes: order.notes,
      whatsappLink,
      estimatedReadyAt: order.estimatedReadyAt,
      completedAt: order.completedAt,
      cancelledAt: order.cancelledAt,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}

export const orderService = new OrderService();