export interface ShopStatus {
  open: boolean;
  message: string;
  openTime: string;
  closeTime: string;
  timezone: string;
  contactNumber: string;
  address: string;
  appointmentSlotDurationMinutes: number;
  updatedAt?: string | null;
}

export interface UpdateShopStatusRequest {
  open?: boolean;
  message?: string;
  openTime?: string;
  closeTime?: string;
  timezone?: string;
  contactNumber?: string;
  address?: string;
  appointmentSlotDurationMinutes?: number;
}
