export type AppointmentStatus = 'BOOKED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

export interface AppointmentFavoriteSnapshot {
  id: string;
  variantId: string;
  sku: string;
  productName: string;
  size?: string;
  color?: string;
  quantityAtBooking: number;
  inStockAtBooking: boolean;
  createdAt: string;
}

export interface Appointment {
  id: string;
  customerId: string;
  appointmentSlotId?: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
  favoriteSnapshots: AppointmentFavoriteSnapshot[];
  createdAt: string;
  updatedAt: string;
}

export interface AvailableSlot {
  id: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  isActive: boolean;
}
