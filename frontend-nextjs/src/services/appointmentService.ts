import { apiGet, apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import { Appointment, AvailableSlot } from '@/types/appointment';

export const appointmentService = {
  async getMyAppointments(
    page = 0,
    size = 10
  ): Promise<ApiResponse<PaginatedResponse<Appointment>>> {
    return apiGet<ApiResponse<PaginatedResponse<Appointment>>>(
      `${API_ROUTES.APPOINTMENTS_MY}?page=${page}&size=${size}&sort=appointmentDate,desc`
    );
  },

  async getAvailableSlots(
    date: string
  ): Promise<ApiResponse<AvailableSlot[]>> {
    return apiGet<ApiResponse<AvailableSlot[]>>(
      `${API_ROUTES.APPOINTMENTS_AVAILABLE_SLOTS}?date=${date}`
    );
  },

  async bookAppointment(payload: {
    appointmentDate: string;
    startTime: string;
    endTime: string;
    notes?: string;
  }): Promise<ApiResponse<Appointment>> {
    return apiPost<typeof payload, ApiResponse<Appointment>>(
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
