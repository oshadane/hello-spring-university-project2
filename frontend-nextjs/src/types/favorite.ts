export type FavoriteSource = 'WEB' | 'MOBILE_QR';

export interface FavoriteItem {
  id: string;
  customerId: string;
  variantId: string;
  productId: string;
  productName: string;
  sku: string;
  size?: string;
  color?: string;
  price: number;
  availableQuantity: number;
  imageUrl?: string;
  source: FavoriteSource;
  createdAt: string;
}
