import { API_ENDPOINTS } from "@/constants/api";
import { apiGet } from "@/lib/api/apiClient";
import { buildQueryString } from "@/lib/utils";
import type { PaginatedResponse } from "@/types/api";
import type { Category, Product, ProductQueryParams } from "@/types/product";

export const productService = {
  getProducts(params?: ProductQueryParams): Promise<PaginatedResponse<Product>> {
    return apiGet<PaginatedResponse<Product>>(`${API_ENDPOINTS.PRODUCTS}${buildQueryString(params)}`);
  },

  getProductById(productId: string): Promise<Product> {
    return apiGet<Product>(`${API_ENDPOINTS.PRODUCTS}/${productId}`);
  },

  getProductBySku(sku: string): Promise<Product> {
    return apiGet<Product>(`${API_ENDPOINTS.PRODUCTS}/sku/${encodeURIComponent(sku)}`);
  },

  getCategories(): Promise<Category[]> {
    return apiGet<Category[]>(API_ENDPOINTS.CATEGORIES);
  },
};
