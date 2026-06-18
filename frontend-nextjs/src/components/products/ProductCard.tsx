'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { Product } from '@/types/product';
import { ROUTES } from '@/constants/routes';

interface ProductCardProps {
  product: Product;
  className?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, className = '' }) => {
  const [isFav, setIsFav] = useState(false);

  const primaryImage = product.images?.find((img) => img.isPrimary) || product.images?.[0];
  const imageUrl = primaryImage?.imageUrl || '/assets/placeholder.png';

  // Unique colors from variants
  const colors = Array.from(
    new Set(product.variants?.map((v) => v.color).filter(Boolean))
  ) as string[];

  // Unique sizes from variants
  const sizes = Array.from(
    new Set(product.variants?.map((v) => v.size).filter(Boolean))
  ) as string[];

  // Stock state
  const totalStock =
    product.variants?.reduce((acc, v) => acc + (v.availableQuantity || 0), 0) || 0;
  const isOutOfStock = totalStock === 0;
  const isLowStock = totalStock > 0 && totalStock <= 5;

  return (
    <div className={`group relative flex flex-col ${className}`}>
      {/* Image container */}
      <Link
        href={`${ROUTES.PRODUCTS}/${product.id}`}
        className="relative block aspect-[3/4] w-full overflow-hidden bg-base-200/50 rounded-xl"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={primaryImage?.altText || product.name}
          className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient overlay on hover for quick-view feel */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl" />

        {/* Stock badge */}
        {(isOutOfStock || isLowStock) && (
          <div
            className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-[0.08em] uppercase ${
              isOutOfStock
                ? 'bg-base-content/80 text-white'
                : 'bg-[var(--spring-green)]/90 text-[var(--spring-olive)]'
            }`}
          >
            {isOutOfStock ? 'Sold Out' : 'Low Stock'}
          </div>
        )}

        {/* Category pill */}
        {product.category?.name && (
          <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/80 backdrop-blur-sm text-[10px] font-semibold tracking-wider uppercase text-base-content/70">
            {product.category.name}
          </div>
        )}

        {/* Favorite button */}
        <button
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all duration-200 ${
            isFav
              ? 'bg-[var(--spring-green)] text-white'
              : 'bg-white/90 backdrop-blur-sm text-base-content/50 hover:text-[var(--spring-olive)] hover:bg-white'
          }`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setIsFav(!isFav);
          }}
          aria-label="Add to favorites"
        >
          <Heart
            className="w-3.5 h-3.5"
            strokeWidth={1.8}
            fill={isFav ? 'currentColor' : 'none'}
          />
        </button>
      </Link>

      {/* Info section */}
      <div className="mt-3.5 flex flex-col gap-1 px-0.5">
        {/* Name + Price row */}
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`${ROUTES.PRODUCTS}/${product.id}`}
            className="flex-1 min-w-0"
          >
            <h3 className="text-[15px] font-medium text-base-content leading-snug group-hover:text-[var(--spring-olive)] transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>
          <span className="text-[15px] font-semibold text-base-content shrink-0 tabular-nums">
            ${product.basePrice?.toFixed(2)}
          </span>
        </div>

        {/* Color swatches row */}
        {colors.length > 0 && (
          <div className="flex items-center gap-1.5 mt-1">
            {colors.slice(0, 5).map((color) => (
              <div
                key={color}
                title={color}
                className="w-4 h-4 rounded-full border-2 border-white ring-1 ring-base-300 shadow-sm cursor-pointer hover:ring-[var(--spring-green)] transition-all"
                style={{ backgroundColor: color.toLowerCase() }}
              />
            ))}
            {colors.length > 5 && (
              <span className="text-[10px] font-medium text-base-content/50 ml-0.5">
                +{colors.length - 5}
              </span>
            )}
          </div>
        )}

        {/* Size pills */}
        {sizes.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap mt-1">
            {sizes.slice(0, 5).map((size) => (
              <span
                key={size}
                className="text-[10px] font-medium text-base-content/60 border border-base-200 rounded px-1.5 py-0.5 leading-none"
              >
                {size}
              </span>
            ))}
            {sizes.length > 5 && (
              <span className="text-[10px] text-base-content/40">+{sizes.length - 5}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
