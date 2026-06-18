export type FavoriteSource = 'WEB' | 'MOBILE_QR';

export interface FavoriteItem {
  id: string;
  productId?: string;
  variantId: string;
  productName?: string;
  categoryName?: string;
  sku?: string;
  size?: string;
  color?: string;
  price?: number;
  imageUrl?: string;
  availableQuantity?: number;
  inStock?: boolean;
  source?: FavoriteSource;
  createdAt: string;
}
