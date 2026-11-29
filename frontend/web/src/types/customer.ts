export interface CustomerDto {
  id: Guid;
  name: string;
  email: string;
  phone: string;
  address?: AddressDto;
  totalSpent: MoneyDto;
  totalOrders: number;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface CreateCustomerDto {
  name: string;
  email: string;
  phone: string;
  address?: CreateAddressDto;
}

export interface UpdateCustomerDto {
  name?: string;
  email?: string;
  phone?: string;
  address?: UpdateAddressDto;
}

export interface CreateAddressDto {
  street: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
}

export interface UpdateAddressDto {
  street?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
}

export type Guid = string;
