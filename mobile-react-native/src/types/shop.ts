export interface ShopStatus {
  open: boolean;
  message: string | null;
  openTime: string | null;
  closeTime: string | null;
  timezone: string | null;
  contactNumber: string | null;
  address: string | null;
  appointmentSlotDurationMinutes: number | null;
  updatedAt: string | null;
}
