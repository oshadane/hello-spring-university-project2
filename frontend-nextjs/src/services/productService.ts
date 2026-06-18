import { apiGet } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';

export const productService = {
  async getProducts(params?: Record<string, unknown>): Promise<ApiResponse<PaginatedResponse<unknown>>> {
    const query = params ? `?${new URLSearchParams(params as Record<string, string>).toString()}` : '';
    return apiGet<ApiResponse<PaginatedResponse<unknown>>>(`${API_ROUTES.PRODUCTS}${query}`);
  },

  async getProductById(productId: string): Promise<ApiResponse<unknown>> {
    return apiGet<ApiResponse<unknown>>(`${API_ROUTES.PRODUCTS}/${productId}`);
  },

  async getProductBySku(sku: string): Promise<ApiResponse<unknown>> {
    return apiGet<ApiResponse<unknown>>(`${API_ROUTES.PRODUCTS}/sku/${sku}`);
  },

  async getCategories(): Promise<ApiResponse<unknown>> {
    return apiGet<ApiResponse<unknown>>(API_ROUTES.CATEGORIES);
  }
};
