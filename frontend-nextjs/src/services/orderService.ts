import { apiGet, apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { OrderResponse, CreateOrderFromCartRequest } from '@/types/order';
import { ApiResponse, PaginatedResponse } from '@/types/api';

export const orderService = {
  createOrderFromCart: async (data: CreateOrderFromCartRequest) => {
    return apiPost<CreateOrderFromCartRequest, ApiResponse<OrderResponse>>(API_ROUTES.ORDERS.FROM_CART, data);
  },

  getMyOrders: async (params?: Record<string, string | number>) => {
    const urlParams = params ? '?' + new URLSearchParams(params as Record<string, string>).toString() : '';
    return apiGet<ApiResponse<PaginatedResponse<OrderResponse> | OrderResponse[]>>(`${API_ROUTES.ORDERS.MY}${urlParams}`);
  },

  getMyOrder: async (orderId: string) => {
    return apiGet<ApiResponse<OrderResponse>>(`${API_ROUTES.ORDERS.BASE}/${orderId}`);
  },

  cancelMyOrder: async (orderId: string) => {
    return apiPost<undefined, ApiResponse<OrderResponse>>(`${API_ROUTES.ORDERS.BASE}/${orderId}/cancel`);
  }
};
