import { apiGet } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import { DashboardSummary } from '@/types/dashboard';

export const dashboardService = {
  async getDashboardSummary(): Promise<DashboardSummary> {
    const response = await apiGet<ApiResponse<DashboardSummary>>(API_ROUTES.DASHBOARD_SUMMARY);
    return response.data;
  }
};
