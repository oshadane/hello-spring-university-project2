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
  originalFilename?: string;
  contentType?: string;
  fileSizeBytes?: number;
  predictedLabel?: string;
  confidence?: number;
  status: ImageSearchStatus;
  errorMessage?: string;
  createdAt: string;
}
