import { apiGet } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse } from '@/types/api';

export const shopService = {
  async getShopStatus(): Promise<ApiResponse<unknown>> {
    return apiGet<ApiResponse<unknown>>(API_ROUTES.SHOP_STATUS);
  }
};
