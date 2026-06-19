import { apiGet, apiPut } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import { ShopStatus, UpdateShopStatusRequest } from '@/types/shop';

export const shopService = {
  async getShopStatus(): Promise<ApiResponse<ShopStatus>> {
    return apiGet<ApiResponse<ShopStatus>>(API_ROUTES.SHOP_STATUS);
  },

  async updateShopStatus(payload: UpdateShopStatusRequest): Promise<ApiResponse<ShopStatus>> {
    return apiPut<UpdateShopStatusRequest, ApiResponse<ShopStatus>>(
      API_ROUTES.ADMIN_SHOP_STATUS,
      payload
    );
  }
};
