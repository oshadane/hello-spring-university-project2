export type AppointmentStatus = 'BOOKED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

export interface AppointmentFavoriteSnapshot {
  id: string;
  productId?: string;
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
  appointmentSlotId?: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
  favoriteSnapshots?: AppointmentFavoriteSnapshot[];
  createdAt: string;
  updatedAt?: string;
  cancelledAt?: string;
}

export interface AppointmentSlot {
  id: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  remainingCapacity?: number;
  active?: boolean;
  isActive?: boolean;
}

export type AvailableSlot = AppointmentSlot;

export interface AvailableSlotsParams {
  date?: string;
}

export interface BookAppointmentPayload {
  appointmentSlotId: string;
  notes?: string;
}
