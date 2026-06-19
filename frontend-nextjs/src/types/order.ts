export enum OrderStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT',
  PENDING_BANK_TRANSFER = 'PENDING_BANK_TRANSFER',
  CONFIRMED = 'CONFIRMED',
  PROCESSING = 'PROCESSING',
  READY_FOR_PICKUP = 'READY_FOR_PICKUP',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface OrderItem {
  id: string;
  variantId: string;
  productName: string;
  categoryName: string;
  sku: string;
  size: string;
  color: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  imageUrl: string;
  createdAt: string;
}

export interface OrderResponse {
  id: string;
  orderNumber: string;
  customerId: string;
  status: OrderStatus;
  subtotal: number;
  totalAmount: number;
  customerNote?: string;
  items: OrderItem[];
  totalItems: number;
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
}

export interface CreateOrderFromCartRequest {
  customerNote?: string;
}
