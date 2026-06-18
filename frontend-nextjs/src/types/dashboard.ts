export interface ProductDashboardStats {
  totalProducts: number;
  activeProducts: number;
  draftProducts: number;
  outOfStockProducts: number;
  deactivatedProducts: number;
  totalCategories: number;
  totalVariants: number;
  activeVariants: number;
}

export interface InventoryDashboardStats {
  totalAvailableQuantity: number;
  totalDamagedQuantity: number;
  lowStockVariantCount: number;
  outOfStockVariantCount: number;
  stockMovementCountToday: number;
  stockInCountToday: number;
  stockOutCountToday: number;
  damagedCountToday: number;
}

export interface AppointmentDashboardStats {
  totalAppointments: number;
  bookedAppointments: number;
  cancelledAppointments: number;
  completedAppointments: number;
  noShowAppointments: number;
  todayAppointments: number;
  upcomingAppointments: number;
  availableSlotsToday: number;
}

export interface NotificationDashboardStats {
  totalNotifications: number;
  pendingNotifications: number;
  sentNotifications: number;
  failedNotifications: number;
  failedNotificationsToday: number;
}

export interface AiDashboardStats {
  totalChatConversations: number;
  totalChatMessages: number;
  activeChatConversations: number;
  closedChatConversations: number;
  imageSearchCount: number;
  successfulImageSearchCount: number;
  failedImageSearchCount: number;
}

export interface ShopDashboardStatus {
  open: boolean;
  message: string | null;
  openTime: string | null;
  closeTime: string | null;
  timezone: string | null;
}

export interface LowStockVariant {
  variantId: string;
  productId: string;
  productName: string;
  sku: string;
  size: string | null;
  color: string | null;
  availableQuantity: number;
  damagedQuantity: number;
}

export type RecentActivityType =
  | 'APPOINTMENT'
  | 'NOTIFICATION'
  | 'CHATBOT'
  | 'IMAGE_SEARCH'
  | 'INVENTORY';

export interface RecentActivity {
  type: RecentActivityType | string;
  title: string;
  description: string;
  createdAt: string;
}

export interface DashboardSummary {
  productStats: ProductDashboardStats;
  inventoryStats: InventoryDashboardStats;
  appointmentStats: AppointmentDashboardStats;
  notificationStats: NotificationDashboardStats;
  aiStats: AiDashboardStats;
  shopStatus: ShopDashboardStatus;
  lowStockVariants: LowStockVariant[];
  recentActivities: RecentActivity[];
  generatedAt: string;
}
