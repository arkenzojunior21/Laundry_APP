import prisma from '@shared/prisma';
import { AppError } from '@shared/errors';
import { safeJsonParse } from '@shared/utils';

export class CustomerService {
  /**
   * Get customer profile (own profile)
   */
  async getProfile(customerId: string) {
    const customer = await prisma.user.findUnique({
      where: { id: customerId, role: 'CUSTOMER' },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        address: true,
        lat: true,
        lng: true,
        storeId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!customer) throw new AppError('Customer not found', 404, 'CUSTOMER_NOT_FOUND');
    return customer;
  }

  /**
   * Update customer profile
   */
  async updateProfile(customerId: string, data: {
    fullName?: string;
    phone?: string;
    email?: string;
    address?: string;
    lat?: number;
    lng?: number;
  }) {
    if (data.email) {
      const existing = await prisma.user.findFirst({
        where: { email: data.email, NOT: { id: customerId } },
      });
      if (existing) throw new AppError('Email already in use', 409, 'EMAIL_EXISTS');
    }
    if (data.phone) {
      const existing = await prisma.user.findFirst({
        where: { phone: data.phone, NOT: { id: customerId } },
      });
      if (existing) throw new AppError('Phone already in use', 409, 'PHONE_EXISTS');
    }

    return prisma.user.update({
      where: { id: customerId },
      data,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        address: true,
        lat: true,
        lng: true,
        storeId: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  /**
   * Get customer order history
   */
  async getOrderHistory(customerId: string, params: {
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { page, limit, sortBy, sortOrder = 'desc' } = params;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where: { customerId, status: { not: 'BATAL' } },
        include: {
          store: { select: { name: true } },
          outlet: { select: { name: true } },
        },
        orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where: { customerId, status: { not: 'BATAL' } } }),
    ]);

    return {
      data: orders.map((order) => ({
        id: order.id,
        orderNumber: order.orderNumber,
        storeName: order.store.name,
        outletName: order.outlet.name,
        status: order.status,
        pricingTier: order.pricingTier,
        total: order.total,
        estimatedReadyAt: order.estimatedReadyAt,
        createdAt: order.createdAt,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  /**
   * Get customer addresses
   */
  async getAddresses(customerId: string) {
    const customer = await prisma.user.findUnique({
      where: { id: customerId },
      select: { address: true, lat: true, lng: true },
    });
    if (!customer) throw new AppError('Customer not found', 404, 'CUSTOMER_NOT_FOUND');

    return {
      address: customer.address,
      lat: customer.lat,
      lng: customer.lng,
    };
  }

  /**
   * Store admin: get customers for store
   */
  async getStoreCustomers(storeId: string, params: {
    search?: string;
    page: number;
    limit: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }) {
    const { search, page, limit, sortBy, sortOrder = 'desc' } = params;

    const where: any = { role: 'CUSTOMER', storeId };
    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: 'insensitive' } },
        { phone: { contains: search } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [customers, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          address: true,
          lat: true,
          lng: true,
          createdAt: true,
          _count: { select: { orders: true } },
        },
        orderBy: sortBy ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.user.count({ where }),
    ]);

    return {
      data: customers.map((c) => ({
        ...c,
        totalOrders: c._count.orders,
        _count: undefined,
      })),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }
}

export const customerService = new CustomerService();