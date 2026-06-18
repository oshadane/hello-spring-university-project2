export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'OUT_OF_STOCK' | 'DEACTIVATED';

export interface Category {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductVariant {
  id: string;
  productId?: string;
  sku: string;
  size?: string;
  color?: string;
  price: number;
  availableQuantity: number;
  damagedQuantity?: number;
  reservedQuantity?: number;
  lowStockThreshold?: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductImage {
  id: string;
  productId?: string;
  imageUrl: string;
  altText?: string;
  sortOrder: number;
  isPrimary: boolean;
  createdAt?: string;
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
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductVariantRequest {
  sku: string;
  size?: string;
  color?: string;
  price: number;
  availableQuantity?: number;
  lowStockThreshold?: number;
}

export interface ProductImageRequest {
  imageUrl: string;
  altText?: string;
  sortOrder?: number;
  isPrimary?: boolean;
}

export interface CreateProductRequest {
  categoryId: string;
  name: string;
  description?: string;
  basePrice: number;
  material?: string;
  fitType?: string;
  targetGender?: string;
  careInstructions?: string;
  status?: ProductStatus;
  variants?: ProductVariantRequest[];
  images?: ProductImageRequest[];
}

export interface UpdateProductRequest {
  categoryId?: string;
  name?: string;
  description?: string;
  basePrice?: number;
  material?: string;
  fitType?: string;
  targetGender?: string;
  careInstructions?: string;
  status?: ProductStatus;
  isActive?: boolean;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
}
