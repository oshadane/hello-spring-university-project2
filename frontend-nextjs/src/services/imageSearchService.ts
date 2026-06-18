import { apiGet, apiPostMultipart } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import {
  ImageSearchLog,
  ImageSearchResponse,
} from '@/types/imageSearch';

type ImageSearchLogListData = ImageSearchLog[] | PaginatedResponse<ImageSearchLog>;

export interface ImageSearchLogParams {
  page?: number;
  size?: number;
}

function isPaginatedLogs(
  data: ImageSearchLogListData
): data is PaginatedResponse<ImageSearchLog> {
  return !Array.isArray(data) && Array.isArray(data.content);
}

export const imageSearchService = {
  async searchByImage(
    image: File,
    guestSessionId?: string
  ): Promise<ApiResponse<ImageSearchResponse>> {
    const formData = new FormData();
    formData.append('image', image);

    const trimmedGuestSessionId = guestSessionId?.trim();
    if (trimmedGuestSessionId) {
      formData.append('guestSessionId', trimmedGuestSessionId);
    }

    return apiPostMultipart<ApiResponse<ImageSearchResponse>>(
      API_ROUTES.IMAGE_SEARCH,
      formData
    );
  },

  async getMyImageSearchLogs(
    params: ImageSearchLogParams = {}
  ): Promise<ApiResponse<ImageSearchLog[]>> {
    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const response = await apiGet<ApiResponse<ImageSearchLogListData>>(
      `${API_ROUTES.IMAGE_SEARCH_MY_LOGS}?page=${page}&size=${size}&sort=createdAt,desc`
    );

    const logs = response.data
      ? isPaginatedLogs(response.data)
        ? response.data.content
        : response.data
      : [];

    return {
      ...response,
      data: logs,
    };
  },
};
