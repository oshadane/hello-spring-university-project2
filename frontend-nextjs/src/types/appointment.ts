export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED' | 'NO_SHOW';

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

export interface AdminAppointment {
  id: string;
  customerId: string;
  customerName?: string;
  customerEmail?: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UpdateAppointmentStatusRequest {
  status: AppointmentStatus;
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
  startTime: string;
  endTime: string;
  notes?: string;
}

export interface CreateAppointmentSlotRequest {
  slotDate: string;
  startTime: string;
  endTime: string;
  capacity: number;
}
