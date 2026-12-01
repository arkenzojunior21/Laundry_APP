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

// API endpoints - typed for autocomplete and type safety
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
    detail: (slug: string) => '/api/stores/' + slug,
    create: '/api/stores',
    update: (id: string) => '/api/stores/' + id,
    delete: (id: string) => '/api/stores/' + id,
    outlets: (storeId: string) => '/api/stores/' + storeId + '/outlets',
    outletDetail: (storeId: string, outletId: string) => '/api/stores/' + storeId + '/outlets/' + outletId,
    services: (outletId: string) => '/api/outlets/' + outletId + '/services',
  },
  services: {
    listByOutlet: (outletId: string) => '/api/services/outlet/' + outletId,
    listByStore: (storeId: string) => '/api/services/store/' + storeId,
    create: '/api/services',
    update: (id: string) => '/api/services/' + id,
    delete: (id: string) => '/api/services/' + id,
    pricing: (id: string) => '/api/services/' + id + '/pricing',
  },
  orders: {
    create: '/api/orders',
    listByCustomer: (customerId: string) => '/api/orders/customer/' + customerId,
    listByOutlet: (outletId: string) => '/api/orders/outlet/' + outletId,
    getById: (id: string) => '/api/orders/' + id,
    getItems: (id: string) => '/api/orders/' + id + '/items',
    updateStatus: (id: string) => '/api/orders/' + id + '/status',
    pay: (id: string) => '/api/orders/' + id + '/pay',
    whatsapp: (id: string) => '/api/orders/' + id + '/whatsapp',
    confirm: (id: string) => '/api/orders/' + id + '/confirm',
    walkIn: '/api/orders/walk-in',
  },
  customers: {
    list: '/api/customers',
    detail: (id: string) => '/api/customers/' + id,
    create: '/api/customers',
    update: (id: string) => '/api/customers/' + id,
    delete: (id: string) => '/api/customers/' + id,
    orders: (id: string) => '/api/customers/' + id + '/orders',
  },
  payments: {
    listByOrder: (orderId: string) => '/api/payments/order/' + orderId,
    create: '/api/payments',
  },
  campaigns: {
    list: '/api/campaigns',
    detail: (id: string) => '/api/campaigns/' + id,
    create: '/api/campaigns',
    update: (id: string) => '/api/campaigns/' + id,
    delete: (id: string) => '/api/campaigns/' + id,
    apply: (id: string) => '/api/campaigns/' + id + '/apply',
    validate: '/api/campaigns/validate',
  },
  outlets: {
    list: '/api/outlets',
    detail: (id: string) => '/api/outlets/' + id,
    create: '/api/outlets',
    update: (id: string) => '/api/outlets/' + id,
    delete: (id: string) => '/api/outlets/' + id,
    services: (id: string) => '/api/outlets/' + id + '/services',
  },
  reports: {
    revenue: '/api/reports/revenue',
    orders: '/api/reports/orders',
    services: '/api/reports/services',
    customers: '/api/reports/customers',
    export: '/api/reports/export',
  },
  whatsapp: {
    generateOrderConfirmation: (orderId: string) => '/api/whatsapp/order-confirmation/' + orderId,
    sendOrderConfirmation: (orderId: string) => '/api/whatsapp/send-confirmation/' + orderId,
  },
};

// API helper functions
export const api = {
  get: async function<T>(url: string): Promise<T> {
    const response = await apiClient.get(url);
    return response.data;
  },

  post: async function<T, D>(url: string, data: D): Promise<T> {
    const response = await apiClient.post(url, data);
    return response.data;
  },

  put: async function<T, D>(url: string, data: D): Promise<T> {
    const response = await apiClient.put(url, data);
    return response.data;
  },

  delete: async function<T>(url: string): Promise<T> {
    const response = await apiClient.delete(url);
    return response.data;
  },

  patch: async function<T, D>(url: string, data: D): Promise<T> {
    const response = await apiClient.patch(url, data);
    return response.data;
  },

  // Auth methods
  auth: {
    login: async function(email: string, password: string) {
      return api.post(endpoints.auth.login, { email: email, password: password });
    },
    register: async function(name: string, email: string, password: string) {
      return api.post(endpoints.auth.register, { name: name, email: email, password: password });
    },
    logout: async function() {
      return api.post(endpoints.auth.logout, {});
    },
    getMe: async function() {
      return api.get(endpoints.auth.me);
    },
  },

  // Store methods
  stores: {
    list: async function() {
      return api.get(endpoints.stores.list);
    },
    detail: async function(slug: string) {
      return api.get(endpoints.stores.detail(slug));
    },
    create: async function(dto: any) {
      return api.post(endpoints.stores.create, dto);
    },
    update: async function(id: string, dto: any) {
      return api.put(endpoints.stores.update(id), dto);
    },
    delete: async function(id: string) {
      return api.delete(endpoints.stores.delete(id));
    },
  },

  // Order methods
  orders: {
    create: async function(dto: any) {
      return api.post(endpoints.orders.create, dto);
    },
    listByCustomer: async function(customerId: string) {
      return api.get(endpoints.orders.listByCustomer(customerId));
    },
    listByOutlet: async function(outletId: string) {
      return api.get(endpoints.orders.listByOutlet(outletId));
    },
    getById: async function(id: string) {
      return api.get(endpoints.orders.getById(id));
    },
    getItems: async function(id: string) {
      return api.get(endpoints.orders.getItems(id));
    },
    updateStatus: async function(id: string, status: any) {
      return api.post(endpoints.orders.updateStatus(id), { status: status });
    },
    pay: async function(id: string, paymentData: any) {
      return api.post(endpoints.orders.pay(id), paymentData);
    },
    whatsapp: async function(id: string) {
      return api.post(endpoints.orders.whatsapp(id), {});
    },
    confirm: async function(id: string, data: { campaignId?: string; discountAmount?: number; paymentMethod?: string }) {
      return api.post(endpoints.orders.confirm(id), data);
    },
    walkIn: async function() {
      return api.post(endpoints.orders.walkIn, {});
    },
  },

  // Customer methods
  customers: {
    list: async function() {
      return api.get(endpoints.customers.list);
    },
    detail: async function(id: string) {
      return api.get(endpoints.customers.detail(id));
    },
    create: async function(dto: any) {
      return api.post(endpoints.customers.create, dto);
    },
    update: async function(id: string, dto: any) {
      return api.put(endpoints.customers.update(id), dto);
    },
    delete: async function(id: string) {
      return api.delete(endpoints.customers.delete(id));
    },
    orders: async function(id: string) {
      return api.get(endpoints.customers.orders(id));
    },
  },

  // Service methods
  services: {
    listByOutlet: async function(outletId: string) {
      return api.get(endpoints.services.listByOutlet(outletId));
    },
    listByStore: async function(storeId: string) {
      return api.get(endpoints.services.listByStore(storeId));
    },
    create: async function(dto: any) {
      return api.post(endpoints.services.create, dto);
    },
    update: async function(id: string, dto: any) {
      return api.put(endpoints.services.update(id), dto);
    },
    delete: async function(id: string) {
      return api.delete(endpoints.services.delete(id));
    },
    pricing: async function(id: string) {
      return api.get(endpoints.services.pricing(id));
    },
  },

  // Campaign methods
  campaigns: {
    list: async function() {
      return api.get(endpoints.campaigns.list);
    },
    detail: async function(id: string) {
      return api.get(endpoints.campaigns.detail(id));
    },
    create: async function(dto: any) {
      return api.post(endpoints.campaigns.create, dto);
    },
    update: async function(id: string, dto: any) {
      return api.put(endpoints.campaigns.update(id), dto);
    },
    delete: async function(id: string) {
      return api.delete(endpoints.campaigns.delete(id));
    },
    apply: async function(id: string, dto: any) {
      return api.post(endpoints.campaigns.apply(id), dto);
    },
    validate: async function(id: string) {
      return api.get(endpoints.campaigns.validate);
    },
  },

  // Outlet methods
  outlets: {
    list: async function() {
      return api.get(endpoints.outlets.list);
    },
    detail: async function(id: string) {
      return api.get(endpoints.outlets.detail(id));
    },
    create: async function(dto: any) {
      return api.post(endpoints.outlets.create, dto);
    },
    update: async function(id: string, dto: any) {
      return api.put(endpoints.outlets.update(id), dto);
    },
    delete: async function(id: string) {
      return api.delete(endpoints.outlets.delete(id));
    },
    services: async function(id: string) {
      return api.get(endpoints.outlets.services(id));
    },
  },

  // Report methods
  reports: {
    revenue: async function(dateFrom: string, dateTo: string) {
      return api.get(endpoints.reports.revenue + '?from=' + dateFrom + '&to=' + dateTo);
    },
    orders: async function(dateFrom: string, dateTo: string) {
      return api.get(endpoints.reports.orders + '?from=' + dateFrom + '&to=' + dateTo);
    },
    services: async function() {
      return api.get(endpoints.reports.services);
    },
    customers: async function() {
      return api.get(endpoints.reports.customers);
    },
    export: async function() {
      return api.get(endpoints.reports.export);
    },
  },

  // WhatsApp methods
  whatsapp: {
    generateOrderConfirmation: function(orderId: string) {
      return api.get(endpoints.whatsapp.generateOrderConfirmation(orderId));
    },
    sendOrderConfirmation: function(orderId: string) {
      return api.get(endpoints.whatsapp.sendOrderConfirmation(orderId));
    },
  },
};

// Export typed default instance
export default apiClient as any;
