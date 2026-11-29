export interface CampaignDto {
  id: string;
  name: string;
  description: string;
  code: string;
  discountType: 'Percentage' | 'FixedAmount';
  discountValue: number;
  minimumOrderAmount?: number;
  maximumDiscountAmount?: number;
  usageLimit?: number;
  usageCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
  applicableOutletIds: string[];
  applicableServiceIds: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface CreateCampaignDto {
  name: string;
  description: string;
  code: string;
  discountType: 'Percentage' | 'FixedAmount';
  discountValue: number;
  minimumOrderAmount?: number;
  maximumDiscountAmount?: number;
  usageLimit?: number;
  startDate: string;
  endDate: string;
  applicableOutletIds: string[];
  applicableServiceIds: string[];
}

export interface UpdateCampaignDto {
  name?: string;
  description?: string;
  discountType?: 'Percentage' | 'FixedAmount';
  discountValue?: number;
  minimumOrderAmount?: number;
  maximumDiscountAmount?: number;
  usageLimit?: number;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
  applicableOutletIds?: string[];
  applicableServiceIds?: string[];
}