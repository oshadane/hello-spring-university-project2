import { apiGet, apiPostMultipart } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';
import { ApiResponse, PaginatedResponse } from '@/types/api';
import {
  AdminImageSearchLogParams,
  ImageSearchLog,
  ImageSearchLogListData,
  ImageSearchLogPage,
  ImageSearchResponse,
} from '@/types/imageSearch';

function isPaginatedLogs(
  data: ImageSearchLogListData
): data is PaginatedResponse<ImageSearchLog> {
  return !Array.isArray(data) && Array.isArray(data.content);
}

function normalizeImageSearchLogPage(
  data: ImageSearchLogListData,
  page: number,
  size: number
): ImageSearchLogPage {
  if (isPaginatedLogs(data)) {
    return data;
  }

  return {
    content: data,
    pageable: {
      pageNumber: page,
      pageSize: size,
      sort: { empty: true, sorted: false, unsorted: true },
      offset: page * size,
      paged: true,
      unpaged: false,
    },
    last: true,
    totalPages: data.length > 0 ? 1 : 0,
    totalElements: data.length,
    size,
    number: page,
    sort: { empty: true, sorted: false, unsorted: true },
    first: true,
    numberOfElements: data.length,
    empty: data.length === 0,
  };
}

export interface ImageSearchLogParams {
  page?: number;
  size?: number;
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

  async getAdminImageSearchLogs(
    params: AdminImageSearchLogParams = {}
  ): Promise<ApiResponse<ImageSearchLogPage>> {
    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const query = new URLSearchParams({
      page: String(page),
      size: String(size),
      sort: params.sort ?? 'createdAt,desc',
    });

    if (params.status) {
      query.set('status', params.status);
    }

    const response = await apiGet<ApiResponse<ImageSearchLogListData>>(
      `${API_ROUTES.ADMIN_IMAGE_SEARCH_LOGS}?${query.toString()}`
    );

    return {
      ...response,
      data: normalizeImageSearchLogPage(response.data ?? [], page, size),
    };
  },
};

