export enum CartStatus {
  ACTIVE = 'ACTIVE',
  CHECKED_OUT = 'CHECKED_OUT',
  ABANDONED = 'ABANDONED'
}

export interface CartItem {
  id: string;
  variantId: string;
  productId: string;
  productName: string;
  categoryName: string;
  sku: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  imageUrl: string;
  availableQuantity: number;
  inStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CartResponse {
  id: string;
  customerId: string;
  status: CartStatus;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  createdAt: string;
  updatedAt: string;
}

export interface AddCartItemRequest {
  variantId: string;
  quantity: number;
}

export interface UpdateCartItemRequest {
  quantity: number;
}
