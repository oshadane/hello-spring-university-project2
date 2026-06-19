export type ProductStatus = "ACTIVE" | "DEACTIVATED";

export interface Category {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  size: string;
  color: string;
  price: number;
  availableQuantity: number;
  damagedQuantity: number;
  reservedQuantity: number;
  lowStockThreshold: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  id: string;
  imageUrl: string;
  altText: string | null;
  sortOrder: number;
  isPrimary: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  category: Category;
  name: string;
  description: string | null;
  basePrice: number;
  material: string | null;
  fitType: string | null;
  targetGender: string | null;
  careInstructions: string | null;
  status: ProductStatus;
  isActive: boolean;
  variants: ProductVariant[];
  images: ProductImage[];
  createdAt: string;
  updatedAt: string;
}

export interface ProductQueryParams {
  categoryId?: string;
  keyword?: string;
  page?: number;
  size?: number;
  sort?: string;
}
