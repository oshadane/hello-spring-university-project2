import { apiGet, apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import {
  NotificationLog,
  NotificationLogListData,
  NotificationLogPage,
  NotificationLogParams,
} from '@/types/notification';

function isPaginatedNotificationLogs(
  data: NotificationLogListData
): data is NotificationLogPage {
  return !Array.isArray(data) && Array.isArray(data.content);
}

function normalizeNotificationLogPage(
  data: NotificationLogListData,
  page: number,
  size: number
): NotificationLogPage {
  if (isPaginatedNotificationLogs(data)) {
    return data;
  }

  return {
    content: data,
    pageable: {
      pageNumber: page,
      pageSize: size,
      sort: { empty: true, sorted: false, unsorted: true },
      offset: page * size,
      paged: true,
      unpaged: false,
    },
    last: true,
    totalPages: data.length > 0 ? 1 : 0,
    totalElements: data.length,
    size,
    number: page,
    sort: { empty: true, sorted: false, unsorted: true },
    first: true,
    numberOfElements: data.length,
    empty: data.length === 0,
  };
}

export const notificationService = {
  async getNotificationLogs(
    params: NotificationLogParams = {}
  ): Promise<ApiResponse<NotificationLogPage>> {
    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const query = new URLSearchParams({
      page: String(page),
      size: String(size),
      sort: params.sort ?? 'createdAt,desc',
    });

    if (params.status) {
      query.set('status', params.status);
    }

    if (params.type) {
      query.set('type', params.type);
    }

    const response = await apiGet<ApiResponse<NotificationLogListData>>(
      `${API_ROUTES.ADMIN_NOTIFICATION_LOGS}?${query.toString()}`
    );

    return {
      ...response,
      data: normalizeNotificationLogPage(response.data ?? [], page, size),
    };
  },

  async processDueNotifications(): Promise<ApiResponse<void>> {
    return apiPost<undefined, ApiResponse<void>>(
      API_ROUTES.ADMIN_NOTIFICATIONS_PROCESS_DUE
    );
  },

  async sendAppointmentConfirmation(
    appointmentId: string
  ): Promise<ApiResponse<NotificationLog>> {
    return apiPost<undefined, ApiResponse<NotificationLog>>(
      `${API_ROUTES.ADMIN_NOTIFICATIONS_APPOINTMENTS}/${appointmentId}/confirmation`
    );
  },

  async scheduleAppointmentReminder(
    appointmentId: string
  ): Promise<ApiResponse<NotificationLog>> {
    return apiPost<undefined, ApiResponse<NotificationLog>>(
      `${API_ROUTES.ADMIN_NOTIFICATIONS_APPOINTMENTS}/${appointmentId}/schedule-reminder`
    );
  },
};
