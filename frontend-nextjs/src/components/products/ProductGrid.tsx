import React from 'react';
import { PackageSearch } from 'lucide-react';
import { Product } from '@/types/product';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
}

const SkeletonCard = () => (
  <div className="flex flex-col gap-3 animate-pulse">
    {/* Image skeleton */}
    <div className="bg-base-200 aspect-[3/4] w-full rounded-xl" />
    {/* Name + price */}
    <div className="flex justify-between gap-2 px-0.5">
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-base-200 rounded w-3/4" />
        <div className="h-3 bg-base-200 rounded w-1/2" />
      </div>
      <div className="h-4 bg-base-200 rounded w-12 shrink-0" />
    </div>
    {/* Color swatches */}
    <div className="flex gap-1.5 px-0.5">
      {[...Array(3)].map((_, j) => (
        <div key={j} className="w-4 h-4 rounded-full bg-base-200" />
      ))}
    </div>
  </div>
);

export const ProductGrid: React.FC<ProductGridProps> = ({ products, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10">
        {[...Array(8)].map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="py-24 flex flex-col items-center justify-center text-center gap-4">
        <div className="w-14 h-14 rounded-full bg-base-200/70 flex items-center justify-center">
          <PackageSearch className="w-6 h-6 text-base-content/30" strokeWidth={1.5} />
        </div>
        <div>
          <h3 className="text-base font-semibold text-base-content/70 mb-1">
            No products found
          </h3>
          <p className="text-sm text-base-content/45 max-w-xs">
            Try adjusting your filters or search to find what you&apos;re looking for.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-10">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
