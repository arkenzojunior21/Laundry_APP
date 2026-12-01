export interface CustomerDto {
  id: Guid;
  name: string;
  email: string;
  phone: string;
  address?: any;
  totalSpent: any;
  totalOrders: number;
  createdAt: Date;
  updatedAt: Date | null;
}

export interface CreateCustomerDto {
  name: string;
  email: string;
  phone: string;
  address?: Createany;
}

export interface UpdateCustomerDto {
  name?: string;
  email?: string;
  phone?: string;
  address?: Updateany;
}

export interface Createany {
  street: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
}

export interface Updateany {
  street?: string;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
}

export type Guid = string;
