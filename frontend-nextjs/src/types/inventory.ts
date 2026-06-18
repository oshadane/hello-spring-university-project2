export type StockMovementType =
  | 'STOCK_IN'
  | 'STOCK_OUT'
  | 'DAMAGED'
  | 'ADJUSTMENT'
  | 'RETURNED'
  | 'RESERVED'
  | 'RESERVATION_RELEASED';

export interface AdjustStockRequest {
  variantId: string;
  newAvailableQuantity: number;
  reason: string;
}

export interface UpdateVariantQuantitiesRequest {
  variantId: string;
  availableQuantity: number;
  damagedQuantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  reason: string;
}

export interface VariantQuantities {
  variantId: string;
  sku: string;
  availableQuantity: number;
  damagedQuantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
}

export interface StockMovement {
  id: string;
  variantId: string;
  sku: string;
  movementType: StockMovementType;
  quantity: number;
  reason?: string | null;
  performedBy?: string | null;
  createdAt: string;
}
