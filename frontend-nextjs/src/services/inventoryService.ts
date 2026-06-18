import { apiGet, apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import {
  AdjustStockRequest,
  MarkDamagedRequest,
  StockInRequest,
  StockMovement,
  UpdateVariantQuantitiesRequest,
  VariantQuantities,
} from '@/types/inventory';

type QueryParamValue = string | number | boolean | null | undefined;

function buildQuery(params?: Record<string, QueryParamValue>): string {
  if (!params) {
    return '';
  }

  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  });

  const queryString = query.toString();
  return queryString ? `?${queryString}` : '';
}

export const inventoryService = {
  async adjustStock(payload: AdjustStockRequest): Promise<ApiResponse<StockMovement>> {
    return apiPost<AdjustStockRequest, ApiResponse<StockMovement>>(API_ROUTES.INVENTORY_ADJUST, payload);
  },

  async stockIn(payload: StockInRequest): Promise<ApiResponse<StockMovement>> {
    return apiPost<StockInRequest, ApiResponse<StockMovement>>(API_ROUTES.INVENTORY_STOCK_IN, payload);
  },

  async markDamaged(payload: MarkDamagedRequest): Promise<ApiResponse<StockMovement>> {
    return apiPost<MarkDamagedRequest, ApiResponse<StockMovement>>(API_ROUTES.INVENTORY_MARK_DAMAGED, payload);
  },

  async getStockMovements(params?: Record<string, QueryParamValue>): Promise<ApiResponse<PaginatedResponse<StockMovement>>> {
    const query = buildQuery(params);
    return apiGet<ApiResponse<PaginatedResponse<StockMovement>>>(`${API_ROUTES.INVENTORY_MOVEMENTS}${query}`);
  },

  async updateVariantQuantities(payload: UpdateVariantQuantitiesRequest): Promise<ApiResponse<VariantQuantities>> {
    return apiPost<UpdateVariantQuantitiesRequest, ApiResponse<VariantQuantities>>(
      API_ROUTES.INVENTORY_VARIANT_QUANTITIES,
      payload
    );
  },
};
