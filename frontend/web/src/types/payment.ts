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

export interface PaymentSummaryDto {
  total: number;
  paid: number;
  pending: number;
  failed: number;
}
