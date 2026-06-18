import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import {
  Category,
  CreateCategoryRequest,
  CreateProductRequest,
  Product,
  UpdateProductRequest,
} from '@/types/product';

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

export const productService = {
  async getProducts(params?: Record<string, QueryParamValue>): Promise<ApiResponse<PaginatedResponse<Product>>> {
    const query = buildQuery(params);
    return apiGet<ApiResponse<PaginatedResponse<Product>>>(`${API_ROUTES.PRODUCTS}${query}`);
  },

  async getAdminProducts(params?: Record<string, QueryParamValue>): Promise<ApiResponse<PaginatedResponse<Product>>> {
    const query = buildQuery(params);
    return apiGet<ApiResponse<PaginatedResponse<Product>>>(`${API_ROUTES.ADMIN_PRODUCTS}${query}`);
  },

  async getProductById(productId: string): Promise<ApiResponse<Product>> {
    return apiGet<ApiResponse<Product>>(`${API_ROUTES.PRODUCTS}/${productId}`);
  },

  async getProductBySku(sku: string): Promise<ApiResponse<Product>> {
    return apiGet<ApiResponse<Product>>(`${API_ROUTES.PRODUCTS}/sku/${sku}`);
  },

  async getCategories(): Promise<ApiResponse<Category[]>> {
    return apiGet<ApiResponse<Category[]>>(API_ROUTES.CATEGORIES);
  },

  async createProduct(payload: CreateProductRequest): Promise<ApiResponse<Product>> {
    return apiPost<CreateProductRequest, ApiResponse<Product>>(API_ROUTES.ADMIN_PRODUCTS, payload);
  },

  async updateProduct(productId: string, payload: UpdateProductRequest): Promise<ApiResponse<Product>> {
    return apiPut<UpdateProductRequest, ApiResponse<Product>>(`${API_ROUTES.ADMIN_PRODUCTS}/${productId}`, payload);
  },

  async deactivateProduct(productId: string): Promise<ApiResponse<void>> {
    return apiDelete<ApiResponse<void>>(`${API_ROUTES.ADMIN_PRODUCTS}/${productId}`);
  },

  async reactivateProduct(productId: string): Promise<ApiResponse<Product>> {
    return apiPost<undefined, ApiResponse<Product>>(`${API_ROUTES.ADMIN_PRODUCTS}/${productId}/reactivate`);
  },

  async createCategory(payload: CreateCategoryRequest): Promise<ApiResponse<Category>> {
    return apiPost<CreateCategoryRequest, ApiResponse<Category>>(API_ROUTES.ADMIN_CATEGORIES, payload);
  },
};
