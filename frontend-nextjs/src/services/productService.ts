import { apiGet } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import { Product, Category } from '@/types/product';

export const productService = {
  async getProducts(params?: Record<string, string | number | boolean>): Promise<ApiResponse<PaginatedResponse<Product>>> {
    const query = params ? `?${new URLSearchParams(params as Record<string, string>).toString()}` : '';
    return apiGet<ApiResponse<PaginatedResponse<Product>>>(`${API_ROUTES.PRODUCTS}${query}`);
  },

  async getProductById(productId: string): Promise<ApiResponse<Product>> {
    return apiGet<ApiResponse<Product>>(`${API_ROUTES.PRODUCTS}/${productId}`);
  },

  async getProductBySku(sku: string): Promise<ApiResponse<Product>> {
    return apiGet<ApiResponse<Product>>(`${API_ROUTES.PRODUCTS}/sku/${sku}`);
  },

  async getCategories(): Promise<ApiResponse<Category[]>> {
    return apiGet<ApiResponse<Category[]>>(API_ROUTES.CATEGORIES);
  }
};
