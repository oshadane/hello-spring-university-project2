import { apiGet, apiPost, apiDelete } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import { FavoriteItem } from '@/types/favorite';

export const favoriteService = {
  async getMyFavorites(
    page = 0,
    size = 10
  ): Promise<ApiResponse<PaginatedResponse<FavoriteItem>>> {
    return apiGet<ApiResponse<PaginatedResponse<FavoriteItem>>>(
      `${API_ROUTES.FAVORITES}?page=${page}&size=${size}`
    );
  },

  async addFavorite(variantId: string): Promise<ApiResponse<FavoriteItem>> {
    return apiPost<undefined, ApiResponse<FavoriteItem>>(
      `${API_ROUTES.FAVORITES}/${variantId}`
    );
  },

  async removeFavorite(variantId: string): Promise<ApiResponse<void>> {
    return apiDelete<ApiResponse<void>>(
      `${API_ROUTES.FAVORITES}/${variantId}`
    );
  },
};
