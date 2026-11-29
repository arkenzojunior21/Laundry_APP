export interface OutletDto {
  id: string;
  name: string;
  slug: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  isActive: boolean;
  operatingHours?: string;
  pricePerKg?: number;
  pricePerPiece?: number;
  timeRange?: {
    open: string;
    close: string;
  };
  createdAt: string;
  updatedAt?: string;
}

export interface CreateOutletDto {
  name: string;
  slug: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  isActive?: boolean;
  operatingHours?: string;
  pricePerKg?: number;
  pricePerPiece?: number;
  timeRange?: {
    open: string;
    close: string;
  };
}

export interface UpdateOutletDto {
  name?: string;
  slug?: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  isActive?: boolean;
  operatingHours?: string;
  pricePerKg?: number;
  pricePerPiece?: number;
  timeRange?: {
    open: string;
    close: string;
  };
}