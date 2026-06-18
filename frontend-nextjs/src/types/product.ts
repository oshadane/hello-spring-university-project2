export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'OUT_OF_STOCK' | 'DEACTIVATED';

export interface Category {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  size?: string;
  color?: string;
  price: number;
  availableQuantity: number;
  isActive: boolean;
}

export interface ProductImage {
  id: string;
  productId: string;
  imageUrl: string;
  altText?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface Product {
  id: string;
  categoryId?: string;
  name: string;
  description?: string;
  basePrice: number;
  material?: string;
  fitType?: string;
  targetGender?: string;
  careInstructions?: string;
  status: ProductStatus;
  isActive: boolean;
  category?: Category;
  variants: ProductVariant[];
  images: ProductImage[];
}
