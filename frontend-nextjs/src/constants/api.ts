export const API_ROUTES = {
  AUTH_REGISTER: '/auth/register',
  AUTH_LOGIN: '/auth/login',
  AUTH_REFRESH: '/auth/refresh-token',
  AUTH_ME: '/me',
  PRODUCTS: '/products',
  CATEGORIES: '/categories',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_APPOINTMENT_SLOTS: '/admin/appointment-slots',
  ADMIN_APPOINTMENTS: '/admin/appointments',
  ADMIN_NOTIFICATION_LOGS: '/admin/notifications/logs',
  ADMIN_NOTIFICATIONS_PROCESS_DUE: '/admin/notifications/process-due',
  ADMIN_NOTIFICATIONS_APPOINTMENTS: '/admin/notifications/appointments',
  ADMIN_SHOP_STATUS: '/admin/shop/status',
  SHOP_STATUS: '/shop/status',
  DASHBOARD_SUMMARY: '/admin/dashboard/summary',
  FAVORITES: '/favorites',
  APPOINTMENTS: '/appointments',
  APPOINTMENTS_MY: '/appointments/my',
  APPOINTMENTS_AVAILABLE_SLOTS: '/appointments/available-slots',
  INVENTORY_ADJUST: '/inventory/adjust',
  INVENTORY_VARIANT_QUANTITIES: '/inventory/variant-quantities',
  INVENTORY_MOVEMENTS: '/inventory/movements',
  INVENTORY_STOCK_IN: '/inventory/stock-in',
  INVENTORY_MARK_DAMAGED: '/inventory/mark-damaged',
  CHATBOT_MESSAGES: '/chatbot/messages',
  CHATBOT_CONVERSATIONS_MY: '/chatbot/conversations/my',
  CHATBOT_CONVERSATIONS: '/chatbot/conversations',
  ADMIN_CHATBOT_CONVERSATIONS: '/admin/chatbot/conversations',
  IMAGE_SEARCH: '/image-search',
  ADMIN_IMAGE_SEARCH_LOGS: '/admin/image-search/logs',
  IMAGE_SEARCH_MY_LOGS: '/image-search/my/logs',
  CART: {
    BASE: '/cart',
    ITEMS: '/cart/items',
    CLEAR: '/cart/clear'
  },
  ORDERS: {
    BASE: '/orders',
    MY: '/orders/my',
    FROM_CART: '/orders/from-cart'
  },
  PAYMENTS: {
    BASE: '/payments',
    MY: '/payments/my',
    MANUAL: '/payments/manual'
  }
} as const;
