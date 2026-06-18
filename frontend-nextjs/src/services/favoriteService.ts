import { apiGet, apiPost, apiDelete } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import { FavoriteItem } from '@/types/favorite';

type FavoriteListData = FavoriteItem[] | PaginatedResponse<FavoriteItem>;

function isPaginatedFavorites(data: FavoriteListData): data is PaginatedResponse<FavoriteItem> {
  return !Array.isArray(data) && Array.isArray(data.content);
}

async function fetchFavorites(page: number, size: number): Promise<ApiResponse<FavoriteItem[]>> {
  const response = await apiGet<ApiResponse<FavoriteListData>>(
    `${API_ROUTES.FAVORITES}?page=${page}&size=${size}`
  );

  const favorites = response.data
    ? isPaginatedFavorites(response.data)
      ? response.data.content
      : response.data
    : [];

  return {
    ...response,
    data: favorites,
  };
}

export const favoriteService = {
  async getFavorites(
    page = 0,
    size = 20
  ): Promise<ApiResponse<FavoriteItem[]>> {
    return fetchFavorites(page, size);
  },

  async getMyFavorites(
    page = 0,
    size = 20
  ): Promise<ApiResponse<FavoriteItem[]>> {
    return fetchFavorites(page, size);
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
