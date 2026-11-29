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
  // Static helper for zero
  static get Zero(): MoneyDto {
    return { amount: 0, currency: 'IDR' };
  }
}

export interface PricingRuleDto {
  id: Guid;
  serviceId: Guid;
  outletId?: Guid;
  pricePerKg: MoneyDto;
  pricePerPiece?: MoneyDto;
  minimumOrderAmount: MoneyDto;
  maximumDiscountAmount: MoneyDto;
  validFrom: Date;
  validTo: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface BulkPricingItemDto {
  pricingRuleId: Guid;
  pricePerKg: MoneyDto;
  pricePerPiece?: MoneyDto;
  minimumOrderAmount: MoneyDto;
  maximumDiscountAmount: MoneyDto;
}

export interface BulkPricingUpdateDto {
  rules: BulkPricingItemDto[];
}

export interface TimeRangeDto {
  open: string; // TimeOnly as string "HH:mm"
  close: string; // TimeOnly as string "HH:mm"
}

export interface StoreDto {
  id: Guid;
  name: string;
  slug: string;
  ownerId: Guid;
  description?: string;
  iconUrl?: string;
  displayOrder: number;
  isActive: boolean;
  timeRange: TimeRangeDto;
  currency: string;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface StoreDetailDto extends StoreDto {
  // Additional detail fields
  outletCount: number;
  serviceCount: number;
  totalRevenue: MoneyDto;
}

export interface CreateStoreDto {
  name: string;
  slug: string;
  description?: string;
  iconUrl?: string;
  displayOrder: number;
  timeRange: TimeRangeDto;
  currency?: string;
}

export interface UpdateStoreDto {
  name?: string;
  slug?: string;
  description?: string;
  iconUrl?: string;
  displayOrder?: number;
  timeRange?: TimeRangeDto;
  isActive?: boolean;
}

export interface OutletDto {
  id: Guid;
  name: string;
  slug: string;
  storeId: Guid;
  address?: AddressDto;
  timeRange: TimeRangeDto;
  deliveryRadiusKm: number;
  deliveryFeePerKm: number;
  minimumOrderForFreeDelivery: number;
  autoAcceptOrders: boolean;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface CreateOutletDto {
  name: string;
  slug: string;
  storeId: Guid;
  address?: CreateAddressDto;
  timeRange: TimeRangeDto;
  deliveryRadiusKm: number;
  deliveryFeePerKm: number;
  minimumOrderForFreeDelivery: number;
  autoAcceptOrders: boolean;
  currency?: string;
}

export interface UpdateOutletDto {
  name?: string;
  slug?: string;
  address?: UpdateAddressDto;
  timeRange?: TimeRangeDto;
  deliveryRadiusKm?: number;
  deliveryFeePerKm?: number;
  minimumOrderForFreeDelivery?: number;
  autoAcceptOrders?: boolean;
  isActive?: boolean;
}

export interface ServiceDto {
  id: Guid;
  name: string;
  slug: string;
  outletId: Guid;
  description?: string;
  pricePerKg: MoneyDto;
  pricePerPiece?: MoneyDto;
  estimatedHoursReguler: number;
  estimatedHoursOneDay: number;
  estimatedHoursExpress: number;
  estimatedHoursQuick: number;
  requiresSpecialHandling: boolean;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface CreateServiceDto {
  name: string;
  slug: string;
  outletId: Guid;
  description?: string;
  pricePerKg: MoneyDto;
  pricePerPiece?: MoneyDto;
  estimatedHoursReguler: number;
  estimatedHoursOneDay: number;
  estimatedHoursExpress: number;
  estimatedHoursQuick: number;
  requiresSpecialHandling: boolean;
  displayOrder: number;
}

export interface UpdateServiceDto {
  name?: string;
  slug?: string;
  description?: string;
  pricePerKg?: MoneyDto;
  pricePerPiece?: MoneyDto;
  estimatedHoursReguler?: number;
  estimatedHoursOneDay?: number;
  estimatedHoursExpress?: number;
  estimatedHoursQuick?: number;
  requiresSpecialHandling?: boolean;
  displayOrder?: number;
  isActive?: boolean;
}

export interface StoreSettingsDto {
  autoAcceptOrders: boolean;
  defaultPreparationTimeMinutes: number;
  allowWalkIn: boolean;
  timezone: string;
  currency: string;
}

export interface OutletSettingsDto {
  autoAcceptOrders: boolean;
  defaultPreparationTimeMinutes: number;
  allowWalkIn: boolean;
  deliveryRadiusKm: number;
  deliveryFeePerKm: number;
  minimumOrderForFreeDelivery: number;
  timezone: string;
}

export type Guid = string;
