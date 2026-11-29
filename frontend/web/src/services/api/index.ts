import axios from 'axios';

// Create axios instance with base URL from environment
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5104',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // for cookies/auth
});

// Add auth token interceptor
apiClient.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' 
      ? localStorage.getItem('token') 
      : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;

// API endpoints
export const endpoints = {
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    logout: '/api/auth/logout',
    me: '/api/auth/me',
    refresh: '/api/auth/refresh',
  },
  platform: {
    dashboard: '/api/platform/dashboard',
    stores: '/api/platform/stores',
    customers: '/api/platform/customers',
    reports: '/api/platform/reports',
  },
  stores: {
    list: '/api/stores',
    detail: (slug: string) => `/api/stores/${slug}`,
    create: '/api/stores',
    update: (id: string) => `/api/stores/${id}`,
    delete: (id: string) => `/api/stores/${id}`,
    outlets: (storeId: string) => `/api/stores/${storeId}/outlets`,
    outletDetail: (storeId: string, outletId: string) => `/api/stores/${storeId}/outlets/${outletId}`,
    services: (outletId: string) => `/api/outlets/${outletId}/services`,
  },
  services: {
    listByOutlet: (outletId: string) => `/api/services/outlet/${outletId}`,
    listByStore: (storeId: string) => `/api/services/store/${storeId}`,
    create: '/api/services',
    update: (id: string) => `/api/services/${id}`,
    delete: (id: string) => `/api/services/${id}`,
    pricing: (id: string) => `/api/services/${id}/pricing`,
  },
  orders: {
    create: '/api/orders',
    listByCustomer: (customerId: string) => `/api/orders/customer/${customerId}`,
    listByOutlet: (outletId: string) => `/api/orders/outlet/${outletId}`,
    getById: (id: string) => `/api/orders/${id}`,
    getItems: (id: string) => `/api/orders/${id}/items`,
    updateStatus: (id: string) => `/api/orders/${id}/status`,
    pay: (id: string) => `/api/orders/${id}/pay`,
    whatsapp: (id: string) => `/api/orders/${id}/whatsapp`,
    confirm: (id: string) => `/api/orders/${id}/confirm`,
    walkIn: '/api/orders/walk-in',
  },
  customers: {
    list: '/api/customers',
    detail: (id: string) => `/api/customers/${id}`,
    create: '/api/customers',
    update: (id: string) => `/api/customers/${id}`,
    delete: (id: string) => `/api/customers/${id}`,
    orders: (id: string) => `/api/customers/${id}/orders`,
  },
  payments: {
    listByOrder: (orderId: string) => `/api/payments/order/${orderId}`,
    create: '/api/payments',
  },
  campaigns: {
    list: '/api/campaigns',
    detail: (id: string) => `/api/campaigns/${id}`,
    create: '/api/campaigns',
    update: (id: string) => `/api/campaigns/${id}`,
    delete: (id: string) => `/api/campaigns/${id}`,
    apply: (id: string) => `/api/campaigns/${id}/apply`,
    validate: '/api/campaigns/validate',
  },
  outlets: {
    list: '/api/outlets',
    detail: (id: string) => `/api/outlets/${id}`,
    create: '/api/outlets',
    update: (id: string) => `/api/outlets/${id}`,
    delete: (id: string) => `/api/outlets/${id}`,
    services: (id: string) => `/api/outlets/${id}/services`,
  },
  reports: {
    revenue: '/api/reports/revenue',
    orders: '/api/reports/orders',
    services: '/api/reports/services',
    customers: '/api/reports/customers',
    export: '/api/reports/export',
  },
  whatsapp: {
    generateOrderConfirmation: (orderId: string) => `/api/whatsapp/order-confirmation/${orderId}`,
    sendOrderConfirmation: (orderId: string) => `/api/whatsapp/send-confirmation/${orderId}`,
  },
};

// API helper functions
export const api = {
  get: async <T>(url: string): Promise<T> => {
    const response = await apiClient.get(url);
    return response.data;
  },
  
  post: async <T, D>(url: string, data: D): Promise<T> => {
    const response = await apiClient.post(url, data);
    return response.data;
  },
  
  put: async <T, D>(url: string, data: D): Promise<T> => {
    const response = await apiClient.put(url, data);
    return response.data;
  },
  
  delete: async <T>(url: string): Promise<T> => {
    const response = await apiClient.delete(url);
    return response.data;
  },
  
  patch: async <T, D>(url: string, data: D): Promise<T> => {
    const response = await apiClient.patch(url, data);
    return response.data;
  },
  
  // Auth methods
  auth: {
    login: async (email: string, password: string) => {
      return api.post<{ token: string }>(endpoints.auth.login, { email, password });
    },
    register: async (name: string, email: string, password: string) => {
      return api.post<{ token: string }>(endpoints.auth.register, { name, email, password });
    },
    logout: async () => {
      return api.post(endpoints.auth.logout);
    },
    getMe: async () => {
      return api.get(endpoints.auth.me);
    },
  },
  
  // Store methods
  stores: {
    list: async () => {
      return api.get<StoreDto[]>(endpoints.stores.list);
    },
    detail: async (slug: string) => {
      return api.get<StoreDetailDto>(endpoints.stores.detail(slug));
    },
    create: async (dto: CreateStoreDto) => {
      return api.post<StoreDto>(endpoints.stores.create, dto);
    },
    update: async (id: string, dto: UpdateStoreDto) => {
      return api.put<StoreDto>(endpoints.update(id), dto);
    },
    delete: async (id: string) => {
      return api.delete<void>(endpoints.stores.delete(id));
    },
  },
  
  // Order methods
    orders: {
      create: async (dto: CreateOrderDto) => {
        return api.post<OrderDto>(endpoints.orders.create, dto);
      },
      listByCustomer: async (customerId: string) => {
        return api.get<OrderDto[]>(endpoints.orders.listByCustomer(customerId));
      },
      listByOutlet: async (outletId: string) => {
        return api.get<OrderDto[]>(endpoints.orders.listByOutlet(outletId));
      },
      getById: async (id: string) => {
        return api.get<OrderDetailDto>(endpoints.orders.getById(id));
      },
      getItems: async (id: string) => {
        return api.get<OrderItemDto[]>(endpoints.orders.getItems(id));
      },
      updateStatus: async (id: string, status: OrderStatus) => {
        return api.post<OrderDto>(endpoints.orders.updateStatus(id), { status });
      },
      pay: async (id: string, paymentData: PaymentRecordDto) => {
        return api.post<PaymentRecordDto>(endpoints.orders.pay(id), paymentData);
      },
      confirm: async (id: string, data: { campaignId?: string; discountAmount?: number; paymentMethod?: string }) => {
        return api.post<OrderDto>(endpoints.orders.confirm(id), data);
      },
      walkIn: async (dto: CreateOrderDto) => {
        return api.post<OrderDto>(endpoints.orders.walkIn, dto);
      },
      whatsappMessage: async (id: string) => {
        return api.get<string>(endpoints.whatsapp.generateOrderConfirmation(id));
      },
    },

    // Customer methods
    customers: {
      list: async () => {
        return api.get<CustomerDto[]>(endpoints.customers.list);
      },
      detail: async (id: string) => {
        return api.get<CustomerDto>(endpoints.customers.detail(id));
      },
      create: async (dto: CreateCustomerDto) => {
        return api.post<CustomerDto>(endpoints.customers.create, dto);
      },
      update: async (id: string, dto: UpdateCustomerDto) => {
        return api.put<CustomerDto>(endpoints.customers.update(id), dto);
      },
      delete: async (id: string) => {
        return api.delete<void>(endpoints.customers.delete(id));
      },
      orders: async (id: string) => {
        return api.get<OrderDto[]>(endpoints.customers.orders(id));
      },
    },

    // Payment methods
    payments: {
      listByOrder: async (orderId: string) => {
        return api.get<PaymentRecordDto[]>(endpoints.payments.listByOrder(orderId));
      },
      create: async (dto: PaymentRecordDto) => {
        return api.post<PaymentRecordDto>(endpoints.payments.create, dto);
      },
    },

    // Campaign methods
    campaigns: {
      list: async () => {
        return api.get<CampaignDto[]>(endpoints.campaigns.list);
      },
      detail: async (id: string) => {
        return api.get<CampaignDto>(endpoints.campaigns.detail(id));
      },
      create: async (dto: CreateCampaignDto) => {
        return api.post<CampaignDto>(endpoints.campaigns.create, dto);
      },
      update: async (id: string, dto: UpdateCampaignDto) => {
        return api.put<CampaignDto>(endpoints.campaigns.update(id), dto);
      },
      delete: async (id: string) => {
        return api.delete<void>(endpoints.campaigns.delete(id));
      },
      apply: async (campaignId: string, orderId: string) => {
        return api.post<{ discountAmount: number }>(endpoints.campaigns.apply(campaignId), { orderId });
      },
      validate: async (code: string, orderId: string, customerId: string) => {
        return api.post<{ valid: boolean; discountAmount: number }>(endpoints.campaigns.validate, { code, orderId, customerId });
      },
    },

    // Outlet methods
    outlets: {
      list: async () => {
        return api.get<OutletDto[]>(endpoints.outlets.list);
      },
      detail: async (id: string) => {
        return api.get<OutletDto>(endpoints.outlets.detail(id));
      },
      create: async (dto: CreateOutletDto) => {
        return api.post<OutletDto>(endpoints.outlets.create, dto);
      },
      update: async (id: string, dto: UpdateOutletDto) => {
        return api.put<OutletDto>(endpoints.outlets.update(id), dto);
      },
      delete: async (id: string) => {
        return api.delete<void>(endpoints.outlets.delete(id));
      },
      services: async (outletId: string) => {
        return api.get<ServiceDto[]>(endpoints.outlets.services(outletId));
      },
    },

    // Report methods
    reports: {
      revenue: async (dateFrom: string, dateTo: string) => {
        return api.get<{ label: string; value: number }[]>(`${endpoints.reports.revenue}?from=${dateFrom}&to=${dateTo}`);
      },
      orders: async (dateFrom: string, dateTo: string) => {
        return api.get<{ label: string; value: number }[]>(`${endpoints.reports.orders}?from=${dateFrom}&to=${dateTo}`);
      },
      services: async (dateFrom: string, dateTo: string) => {
        return api.get<{ label: string; value: number }[]>(`${endpoints.reports.services}?from=${dateFrom}&to=${dateTo}`);
      },
      customers: async (dateFrom: string, dateTo: string) => {
        return api.get<{ label: string; value: number }[]>(`${endpoints.reports.customers}?from=${dateFrom}&to=${dateTo}`);
      },
      export: async (format: 'pdf' | 'excel' | 'csv', dateFrom: string, dateTo: string) => {
        return api.get<Blob>(`${endpoints.reports.export}?format=${format}&from=${dateFrom}&to=${dateTo}`, {
          responseType: 'blob',
        });
      },
    },

    // WhatsApp methods
    whatsapp: {
      generateOrderConfirmation: async (orderId: string) => {
        return api.get<string>(endpoints.whatsapp.generateOrderConfirmation(orderId));
      },
      sendOrderConfirmation: async (orderId: string) => {
        return api.post<void>(endpoints.whatsapp.sendOrderConfirmation(orderId));
      },
    },

    // Platform methods (PlatformAdmin only)
    platform: {
      dashboard: async () => {
        return api.get<PlatformDashboardDto>(endpoints.platform.dashboard);
      },
      stores: async () => {
        return api.get<StoreDto[]>(endpoints.platform.stores);
      },
      customers: async () => {
        return api.get<CustomerDto[]>(endpoints.platform.customers);
      },
      reports: async (dateFrom: string, dateTo: string) => {
        return api.get<PlatformReportsDto>(`${endpoints.platform.reports}?from=${dateFrom}&to=${dateTo}`);
      },
    },
  };

// Type exports (will be defined in separate type files)
export type { StoreDto, StoreDetailDto, CreateStoreDto, UpdateStoreDto } from '@/types/store';
export type { OrderDto, OrderDetailDto, CreateOrderDto } from '@/types/order';
export type { CustomerDto, CreateCustomerDto, UpdateCustomerDto } from '@/types/customer';
export type { PaymentRecordDto } from '@/types/payment';
export type { OrderStatus } from '@/types/enums';
