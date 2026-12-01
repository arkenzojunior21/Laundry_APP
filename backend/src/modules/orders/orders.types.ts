export interface CreateOrderItemInput {
  serviceId: string;
  qty: number;
  weightKg?: number;
}

export interface CreateOrderInput {
  outletId: string;
  pricingTier: 'REGULER' | 'ONE_DAY' | 'EXPRESS' | 'QUICK';
  items: CreateOrderItemInput[];
  notes?: string;
  deliveryAddress?: {
    lat: number;
    lng: number;
    address: string;
  };
}

export interface OrderItemOutput {
  id: string;
  serviceId: string;
  serviceName: string;
  category: string;
  unit: string;
  qty: number;
  weightKg?: number;
  unitPrice: number;
  lineTotal: number;
  pricingTier: string;
  metadata: any;
}

export interface OrderOutput {
  id: string;
  orderNumber: string;
  storeId: string;
  storeName: string;
  outletId: string;
  outletName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  status: string;
  pricingTier: string;
  subtotal: number;
  deliveryFee: number;
  discountAmount: number;
  total: number;
  items: OrderItemOutput[];
  notes?: string;
  whatsappLink?: string;
  estimatedReadyAt?: Date;
  completedAt?: Date;
  cancelledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderStatusHistoryOutput {
  id: string;
  orderId: string;
  fromStatus: string;
  toStatus: string;
  changedBy: string;
  changedByName: string;
  notes?: string;
  createdAt: Date;
}

export type OrderStatus = 'BARU' | 'DIPROSES' | 'SELESAI' | 'DIAMBIL' | 'BATAL';
export type PricingTier = 'REGULER' | 'ONE_DAY' | 'EXPRESS' | 'QUICK';

export const STATUS_FLOW: Record<OrderStatus, OrderStatus[]> = {
  BARU: ['DIPROSES', 'BATAL'],
  DIPROSES: ['SELESAI', 'BATAL'],
  SELESAI: ['DIAMBIL'],
  DIAMBIL: [],
  BATAL: [],
};

export const TIER_MULTIPLIERS: Record<PricingTier, number> = {
  REGULER: 1.0,
  ONE_DAY: 1.25,
  EXPRESS: 1.5,
  QUICK: 2.0,
};

export const TIER_LABELS: Record<PricingTier, string> = {
  REGULER: 'Reguler (2-3 hari)',
  ONE_DAY: '1 Hari (Besok)',
  EXPRESS: 'Express (6-12 jam)',
  QUICK: 'Quick (2-4 jam)',
};

export const TIER_ESTIMATED_HOURS: Record<PricingTier, number> = {
  REGULER: 48,
  ONE_DAY: 24,
  EXPRESS: 8,
  QUICK: 3,
};