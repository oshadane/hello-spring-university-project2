import { apiGet } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import { ShopStatus } from '@/types/shop';

export const shopService = {
  async getShopStatus(): Promise<ApiResponse<ShopStatus>> {
    return apiGet<ApiResponse<ShopStatus>>(API_ROUTES.SHOP_STATUS);
  }
};
