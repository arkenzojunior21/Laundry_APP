export interface AddressDto {
  street: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
}

export interface MoneyDto {
  amount: number;
  currency: string;
}

export interface MoneyRangeDto {
  minimum: MoneyDto;
  maximum: MoneyDto;
}

export interface PagingParams {
  page: number;
  pageSize: number;
}

export interface PagedResultDto<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export enum OrderStatus {
  Pending = 'Pending',
  Confirmed = 'Confirmed',
  Preparing = 'Preparing',
  Ready = 'Ready',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export interface OrderItemDto {
  id: Guid;
  serviceId: Guid;
  serviceName: string;
  quantity: number;
  pricePerKg: MoneyDto;
  pricePerPiece?: MoneyDto;
  totalAmount: MoneyDto;
}

export interface CreateOrderDto {
  customerId: Guid;
  outletId: Guid;
  serviceIds: Guid[];
  pickupTimeWindow?: string; // TimeOnly as string "HH:mm"
  deliveryTimeWindow?: string; // TimeOnly as string "HH:mm"
  customerNotes?: string;
  deliveryAddress: AddressDto;
  pickupAddress: AddressDto;
  paymentMethod: PaymentMethod;
}

export interface CreateAddressDto {
  street: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
}

export interface OrderDto {
  id: Guid;
  orderNumber: string;
  customerId: Guid;
  customerName: string;
  outletId: Guid;
  outletName: string;
  status: OrderStatus;
  serviceIds: Guid[];
  totalAmount: MoneyDto;
  subtotal: MoneyDto;
  discountAmount: MoneyDto;
  taxes: MoneyDto;
  pickupTimeWindow?: string;
  deliveryTimeWindow?: string;
  customerNotes?: string;
  deliveryAddress: AddressDto;
  pickupAddress: AddressDto;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface OrderDetailDto extends OrderDto {
  items: OrderItemDto[];
  estimatedReadyAt?: Date;
  completedAt?: Date;
  whatsappMessageId?: Guid;
  whatsappMessageStatus?: 'sent' | 'failed' | 'pending';
}

export interface PaymentRecordDto {
  id: Guid;
  orderId: Guid;
  amount: MoneyDto;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  transactionId?: string;
  createdAt: Date;
}

export enum PaymentMethod {
  Cash = 'Cash',
  Transfer = 'Transfer',
  EWallet = 'EWallet',
}

export enum PaymentStatus {
  Pending = 'Pending',
  Completed = 'Completed',
  Failed = 'Failed',
  Refunded = 'Refunded',
}

export type Guid = string;
