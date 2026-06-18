'use client';

import React, { useMemo } from 'react';
import { ProductVariant } from '@/types/product';

interface ProductVariantSelectorProps {
  variants?: ProductVariant[];
  selectedVariantId?: string;
  onVariantSelect: (variantId: string) => void;
}

export const ProductVariantSelector: React.FC<ProductVariantSelectorProps> = ({ 
  variants = [], 
  selectedVariantId, 
  onVariantSelect 
}) => {
  const selectedVariant = variants.find(v => v.id === selectedVariantId) || variants[0];
  
  // Extract unique colors and sizes
  const colors = useMemo(() => Array.from(new Set(variants.map(v => v.color).filter(Boolean))) as string[], [variants]);
  const sizes = useMemo(() => Array.from(new Set(variants.map(v => v.size).filter(Boolean))) as string[], [variants]);

  if (!variants.length) return null;

  // Simple selector if only one variant and no specific size/color
  if (variants.length === 1 && !colors.length && !sizes.length) {
    return (
      <div className="text-sm">
        <span className="font-medium">SKU:</span> {variants[0].sku}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {colors.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-base-content">Color</span>
            <span className="text-sm text-base-content/60">{selectedVariant?.color || 'Select a color'}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {colors.map(color => {
              // Find a variant with this color to check availability
              const variantWithColor = variants.find(v => v.color === color && (selectedVariant?.size ? v.size === selectedVariant.size : true));
              // Fallback to any variant with this color if size matching fails
              const anyVariantWithColor = variantWithColor || variants.find(v => v.color === color);
              
              const isSelected = selectedVariant?.color === color;
              const isAvailable = (anyVariantWithColor?.availableQuantity || 0) > 0;

              return (
                <button
                  key={color}
                  disabled={!isAvailable}
                  onClick={() => anyVariantWithColor && onVariantSelect(anyVariantWithColor.id)}
                  className={`px-4 py-2 text-sm font-medium rounded-md border transition-all ${
                    isSelected 
                      ? 'border-primary bg-primary/5 text-primary' 
                      : isAvailable 
                        ? 'border-base-300 hover:border-base-content/50 text-base-content' 
                        : 'border-base-200 bg-base-200 text-base-content/40 cursor-not-allowed opacity-50 relative overflow-hidden'
                  }`}
                >
                  {color}
                  {!isAvailable && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-full h-[1px] bg-base-content/30 rotate-45"></span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-base-content">Size</span>
            <span className="text-sm text-base-content/60">{selectedVariant?.size || 'Select a size'}</span>
          </div>
          <div className="flex flex-wrap gap-3">
            {sizes.map(size => {
              // Find a variant with this size and currently selected color
              const variantWithSize = variants.find(v => v.size === size && (selectedVariant?.color ? v.color === selectedVariant.color : true));
              const anyVariantWithSize = variantWithSize || variants.find(v => v.size === size);

              const isSelected = selectedVariant?.size === size;
              const isAvailable = (anyVariantWithSize?.availableQuantity || 0) > 0;

              return (
                <button
                  key={size}
                  disabled={!isAvailable}
                  onClick={() => anyVariantWithSize && onVariantSelect(anyVariantWithSize.id)}
                  className={`w-12 h-12 flex items-center justify-center text-sm font-medium rounded-full border transition-all ${
                    isSelected 
                      ? 'border-neutral bg-neutral text-neutral-content' 
                      : isAvailable 
                        ? 'border-base-300 hover:border-base-content/50 text-base-content' 
                        : 'border-base-200 bg-base-200 text-base-content/40 cursor-not-allowed opacity-50 relative overflow-hidden'
                  }`}
                >
                  {size}
                  {!isAvailable && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-full h-[1px] bg-base-content/30 rotate-45"></span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-2 text-sm">
        <span className="text-base-content/60">SKU: </span>
        <span className="font-medium text-base-content">{selectedVariant?.sku}</span>
      </div>
    </div>
  );
};
