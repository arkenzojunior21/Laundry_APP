import prisma from '@shared/prisma';
import { AppError } from '@shared/errors';
import { formatCurrency } from '@shared/utils';

export class ReportService {
  /**
   * Daily order summary
   */
  async getDailySummary(params: {
    storeId?: string;
    outletId?: string;
    startDate: Date;
    endDate: Date;
    groupBy: 'day' | 'week' | 'month';
  }) {
    const { storeId, outletId, startDate, endDate, groupBy } = params;

    const where: any = {
      createdAt: { gte: startDate, lte: endDate },
      status: { not: 'BATAL' },
    };
    if (storeId) where.storeId = storeId;
    if (outletId) where.outletId = outletId;

    // Date grouping format
    const dateFormat = groupBy === 'day' ? '%Y-%m-%d' : groupBy === 'week' ? '%Y-%u' : '%Y-%m';

    const orders = await prisma.order.groupBy({
      by: ['createdAt'],
      where,
      _count: { id: true },
      _sum: { total: true, subtotal: true, deliveryFee: true, discountAmount: true },
    });

    // Group by date
    const grouped: Record<string, {
      date: string;
      orderCount: number;
      totalRevenue: number;
      subtotal: number;
      deliveryFee: number;
      discountAmount: number;
    }> = {};

    for (const order of orders) {
      const date = order.createdAt.toISOString().split('T')[0];
      const key = groupBy === 'day' ? date : groupBy === 'week' ? this.getWeekKey(order.createdAt) : date.slice(0, 7);

      if (!grouped[key]) {
        grouped[key] = { date: key, orderCount: 0, totalRevenue: 0, subtotal: 0, deliveryFee: 0, discountAmount: 0 };
      }
      grouped[key].orderCount += order._count.id;
      grouped[key].totalRevenue += order._sum.total || 0;
      grouped[key].subtotal += order._sum.subtotal || 0;
      grouped[key].deliveryFee += order._sum.deliveryFee || 0;
      grouped[key].discountAmount += order._sum.discountAmount || 0;
    }

    return Object.values(grouped).sort((a, b) => a.date.localeCompare(b.date));
  }

  /**
   * Revenue by service
   */
  async getRevenueByService(params: {
    storeId?: string;
    outletId?: string;
    startDate: Date;
    endDate: Date;
  }) {
    const { storeId, outletId, startDate, endDate } = params;

    const where: any = {
      createdAt: { gte: startDate, lte: endDate },
      status: { not: 'BATAL' },
    };
    if (storeId) where.storeId = storeId;
    if (outletId) where.outletId = outletId;

    const orders = await prisma.order.findMany({
      where,
      select: { itemsJson: true, total: true },
    });

    const serviceRevenue: Record<string, {
      serviceId: string;
      serviceName: string;
      category: string;
      orderCount: number;
      totalRevenue: number;
      totalQty: number;
    }> = {};

    for (const order of orders) {
      const items = JSON.parse(order.itemsJson || '[]');
      for (const item of items) {
        const key = item.serviceId;
        if (!serviceRevenue[key]) {
          serviceRevenue[key] = {
            serviceId: item.serviceId,
            serviceName: item.serviceName,
            category: item.category,
            orderCount: 0,
            totalRevenue: 0,
            totalQty: 0,
          };
        }
        serviceRevenue[key].orderCount += 1;
        serviceRevenue[key].totalRevenue += item.lineTotal;
        serviceRevenue[key].totalQty += item.qty;
      }
    }

    return Object.values(serviceRevenue).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }

  /**
   * Revenue by outlet
   */
  async getRevenueByOutlet(params: {
    storeId?: string;
    startDate: Date;
    endDate: Date;
  }) {
    const { storeId, startDate, endDate } = params;

    const where: any = {
      createdAt: { gte: startDate, lte: endDate },
      status: { not: 'BATAL' },
    };
    if (storeId) where.storeId = storeId;

    const revenue = await prisma.order.groupBy({
      by: ['outletId'],
      where,
      _count: { id: true },
      _sum: { total: true, subtotal: true, deliveryFee: true, discountAmount: true },
    });

    const outletIds = revenue.map((r) => r.outletId);
    const outlets = await prisma.outlet.findMany({
      where: { id: { in: outletIds } },
      select: { id: true, name: true, code: true },
    });

    const outletMap = new Map(outlets.map((o) => [o.id, o]));

    return revenue.map((r) => ({
      outletId: r.outletId,
      outletName: outletMap.get(r.outletId)?.name || 'Unknown',
      outletCode: outletMap.get(r.outletId)?.code || '',
      orderCount: r._count.id,
      totalRevenue: r._sum.total || 0,
      subtotal: r._sum.subtotal || 0,
      deliveryFee: r._sum.deliveryFee || 0,
      discountAmount: r._sum.discountAmount || 0,
    })).sort((a, b) => b.totalRevenue - a.totalRevenue);
  }

  /**
   * Order status distribution
   */
  async getStatusDistribution(params: {
    storeId?: string;
    outletId?: string;
    startDate: Date;
    endDate: Date;
  }) {
    const { storeId, outletId, startDate, endDate } = params;

    const where: any = {
      createdAt: { gte: startDate, lte: endDate },
    };
    if (storeId) where.storeId = storeId;
    if (outletId) where.outletId = outletId;

    const distribution = await prisma.order.groupBy({
      by: ['status'],
      where,
      _count: { id: true },
    });

    return distribution.map((d) => ({
      status: d.status,
      count: d._count.id,
    }));
  }

  /**
   * Top customers
   */
  async getTopCustomers(params: {
    storeId?: string;
    startDate: Date;
    endDate: Date;
    limit?: number;
  }) {
    const { storeId, startDate, endDate, limit = 10 } = params;

    const where: any = {
      createdAt: { gte: startDate, lte: endDate },
      status: { not: 'BATAL' },
    };
    if (storeId) where.storeId = storeId;

    const customers = await prisma.order.groupBy({
      by: ['customerId'],
      where,
      _count: { id: true },
      _sum: { total: true },
      orderBy: { _sum: { total: 'desc' } },
      take: limit,
    });

    const customerIds = customers.map((c) => c.customerId);
    const users = await prisma.user.findMany({
      where: { id: { in: customerIds } },
      select: { id: true, fullName: true, phone: true, email: true },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    return customers.map((c) => ({
      customerId: c.customerId,
      customerName: userMap.get(c.customerId)?.fullName || 'Unknown',
      customerPhone: userMap.get(c.customerId)?.phone || '',
      orderCount: c._count.id,
      totalSpent: c._sum.total || 0,
    }));
  }

  /**
   * Platform-wide analytics (PlatformAdmin only)
   */
  async getPlatformAnalytics(params: {
    startDate: Date;
    endDate: Date;
  }) {
    const { startDate, endDate } = params;

    const [totalStores, totalOutlets, totalOrders, totalRevenue, totalCustomers, newCustomers] = await Promise.all([
      prisma.store.count(),
      prisma.outlet.count(),
      prisma.order.count({
        where: { createdAt: { gte: startDate, lte: endDate }, status: { not: 'BATAL' } },
      }),
      prisma.order.aggregate({
        where: { createdAt: { gte: startDate, lte: endDate }, status: { not: 'BATAL' } },
        _sum: { total: true },
      }),
      prisma.user.count({
        where: { role: 'CUSTOMER', createdAt: { lte: endDate } },
      }),
      prisma.user.count({
        where: { role: 'CUSTOMER', createdAt: { gte: startDate, lte: endDate } },
      }),
    ]);

    // Top stores by revenue
    const topStores = await prisma.order.groupBy({
      by: ['storeId'],
      where: { createdAt: { gte: startDate, lte: endDate }, status: { not: 'BATAL' } },
      _sum: { total: true },
      _count: { id: true },
      orderBy: { _sum: { total: 'desc' } },
      take: 10,
    });

    const storeIds = topStores.map((s) => s.storeId);
    const stores = await prisma.store.findMany({
      where: { id: { in: storeIds } },
      select: { id: true, name: true, slug: true },
    });

    const storeMap = new Map(stores.map((s) => [s.id, s]));

    return {
      overview: {
        totalStores,
        totalOutlets,
        totalOrders,
        totalRevenue: totalRevenue._sum.total || 0,
        totalCustomers,
        newCustomers,
      },
      topStores: topStores.map((s) => ({
        storeId: s.storeId,
        storeName: storeMap.get(s.storeId)?.name || 'Unknown',
        storeSlug: storeMap.get(s.storeId)?.slug || '',
        orderCount: s._count.id,
        totalRevenue: s._sum.total || 0,
      })),
    };
  }

  private getWeekKey(date: Date): string {
    const year = date.getFullYear();
    const week = this.getWeekNumber(date);
    return `${year}-W${week.toString().padStart(2, '0')}`;
  }

  private getWeekNumber(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  }
}

export const reportService = new ReportService();