import { apiGet, apiPost, apiPut } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import {
  AdminAppointment,
  AvailableSlot,
  AvailableSlotsParams,
  CreateAppointmentSlotRequest,
  UpdateAppointmentStatusRequest,
} from '@/types/appointment';

export const adminAppointmentService = {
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

    return apiGet<ApiResponse<AvailableSlot[]>>(path);
  },

  async createAppointmentSlot(
    payload: CreateAppointmentSlotRequest
  ): Promise<ApiResponse<AvailableSlot>> {
    return apiPost<CreateAppointmentSlotRequest, ApiResponse<AvailableSlot>>(
      API_ROUTES.ADMIN_APPOINTMENT_SLOTS,
      payload
    );
  },

  async getAllAppointments(page: number = 0, size: number = 20): Promise<ApiResponse<PaginatedResponse<AdminAppointment>>> {
    return apiGet<ApiResponse<PaginatedResponse<AdminAppointment>>>(
      `${API_ROUTES.ADMIN_APPOINTMENTS}?page=${page}&size=${size}&sort=appointmentDate,desc&sort=startTime,desc`
    );
  },

  async updateAppointmentStatus(
    appointmentId: string,
    payload: UpdateAppointmentStatusRequest
  ): Promise<ApiResponse<AdminAppointment>> {
    return apiPut<UpdateAppointmentStatusRequest, ApiResponse<AdminAppointment>>(
      `${API_ROUTES.ADMIN_APPOINTMENTS}/${appointmentId}/status`,
      payload
    );
  },
};
