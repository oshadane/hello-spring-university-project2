import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { CartResponse, AddCartItemRequest, UpdateCartItemRequest } from '@/types/cart';
import { ApiResponse } from '@/types/api';

export const cartService = {
  getMyCart: async () => {
    return apiGet<ApiResponse<CartResponse>>(API_ROUTES.CART.BASE);
  },

  addCartItem: async (data: AddCartItemRequest) => {
    return apiPost<AddCartItemRequest, ApiResponse<CartResponse>>(API_ROUTES.CART.ITEMS, data);
  },

  updateCartItem: async (cartItemId: string, data: UpdateCartItemRequest) => {
    return apiPut<UpdateCartItemRequest, ApiResponse<CartResponse>>(`${API_ROUTES.CART.ITEMS}/${cartItemId}`, data);
  },

  removeCartItem: async (cartItemId: string) => {
    return apiDelete<ApiResponse<CartResponse>>(`${API_ROUTES.CART.ITEMS}/${cartItemId}`);
  },

  clearCart: async () => {
    return apiDelete<ApiResponse<void>>(API_ROUTES.CART.CLEAR);
  }
};
