import { API_ENDPOINTS } from "@/constants/api";
import { apiGet } from "@/lib/api/apiClient";
import type { ShopStatus } from "@/types/shop";

export const shopService = {
  getShopStatus(): Promise<ShopStatus> {
    return apiGet<ShopStatus>(API_ENDPOINTS.SHOP_STATUS);
  },
};
