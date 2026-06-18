import { apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse } from '@/types/api';
import {
  AdjustStockRequest,
  StockMovement,
  UpdateVariantQuantitiesRequest,
  VariantQuantities,
} from '@/types/inventory';

export const inventoryService = {
  async adjustStock(payload: AdjustStockRequest): Promise<ApiResponse<StockMovement>> {
    return apiPost<AdjustStockRequest, ApiResponse<StockMovement>>(API_ROUTES.INVENTORY_ADJUST, payload);
  },

  async updateVariantQuantities(payload: UpdateVariantQuantitiesRequest): Promise<ApiResponse<VariantQuantities>> {
    return apiPost<UpdateVariantQuantitiesRequest, ApiResponse<VariantQuantities>>(
      API_ROUTES.INVENTORY_VARIANT_QUANTITIES,
      payload
    );
  },
};
