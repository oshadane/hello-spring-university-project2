import { PaginatedResponse } from './api';

export interface ImageSearchProductResult {
  productId: string;
  variantId?: string;
  productName: string;
  categoryName?: string;
  sku?: string;
  size?: string;
  color?: string;
  price?: number;
  imageUrl?: string;
  availableQuantity?: number;
  inStock?: boolean;
  matchReason?: string;
}

export interface ImageSearchResponse {
  searchLogId: string;
  predictedLabel?: string;
  confidence?: number;
  results: ImageSearchProductResult[];
  createdAt: string;
}

export type ImageSearchStatus = 'SUCCESS' | 'FAILED';

export interface ImageSearchLog {
  id: string;
  customerId?: string | null;
  guestSessionId?: string | null;
  originalFilename?: string | null;
  contentType?: string | null;
  fileSizeBytes?: number | null;
  predictedLabel?: string | null;
  confidence?: number | null;
  status: ImageSearchStatus;
  errorMessage?: string | null;
  createdAt: string;
}

export interface AdminImageSearchLogParams {
  status?: ImageSearchStatus;
  page?: number;
  size?: number;
  sort?: string;
}

export type ImageSearchLogPage = PaginatedResponse<ImageSearchLog>;

export type ImageSearchLogListData = ImageSearchLogPage | ImageSearchLog[];

export type ImageSearchStatusFilter = 'ALL' | ImageSearchStatus;

export const IMAGE_SEARCH_STATUSES: ImageSearchStatus[] = ['SUCCESS', 'FAILED'];
