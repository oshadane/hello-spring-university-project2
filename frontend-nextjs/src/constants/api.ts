export const API_ROUTES = {
  AUTH_REGISTER: '/auth/register',
  AUTH_LOGIN: '/auth/login',
  AUTH_REFRESH: '/auth/refresh-token',
  AUTH_ME: '/me',
  PRODUCTS: '/products',
  CATEGORIES: '/categories',
  SHOP_STATUS: '/shop/status',
  DASHBOARD_SUMMARY: '/admin/dashboard/summary',
  FAVORITES: '/favorites',
  APPOINTMENTS: '/appointments',
  APPOINTMENTS_MY: '/appointments/my',
  APPOINTMENTS_AVAILABLE_SLOTS: '/appointments/available-slots',
} as const;
