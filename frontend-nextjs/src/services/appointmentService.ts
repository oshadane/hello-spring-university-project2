import { apiGet, apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import {
  Appointment,
  AvailableSlot,
  AvailableSlotsParams,
  BookAppointmentPayload,
} from '@/types/appointment';

export const appointmentService = {
  async getMyAppointments(
    page = 0,
    size = 10
  ): Promise<ApiResponse<PaginatedResponse<Appointment> | Appointment[]>> {
    return apiGet<ApiResponse<PaginatedResponse<Appointment> | Appointment[]>>(
      `${API_ROUTES.APPOINTMENTS_MY}?page=${page}&size=${size}&sort=appointmentDate,desc`
    );
  },

  async getAvailableSlots(
    params: AvailableSlotsParams = {}
  ): Promise<ApiResponse<AvailableSlot[]>> {
    const query = new URLSearchParams();
    if (params.date) {
      query.set('date', params.date);
    }

    const path = query.size
      ? `${API_ROUTES.APPOINTMENTS_AVAILABLE_SLOTS}?${query.toString()}`
      : API_ROUTES.APPOINTMENTS_AVAILABLE_SLOTS;

    return apiGet<ApiResponse<AvailableSlot[]>>(
      path
    );
  },

  async bookAppointment(
    payload: BookAppointmentPayload
  ): Promise<ApiResponse<Appointment>> {
    return apiPost<BookAppointmentPayload, ApiResponse<Appointment>>(
      API_ROUTES.APPOINTMENTS,
      payload
    );
  },

  async cancelAppointment(
    appointmentId: string
  ): Promise<ApiResponse<Appointment>> {
    return apiPost<undefined, ApiResponse<Appointment>>(
      `${API_ROUTES.APPOINTMENTS}/${appointmentId}/cancel`
    );
  },
};
