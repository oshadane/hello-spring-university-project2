'use client';

import React, { useState, useEffect } from 'react';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ProductFilters } from '@/components/products/ProductFilters';
import { ProductGrid } from '@/components/products/ProductGrid';
import { productService } from '@/services/productService';
import { Product, Category } from '@/types/product';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<Record<string, string | boolean>>({});

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await productService.getCategories();
        if (res.success) setCategories(res.data);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const activeFilters = Object.fromEntries(
          Object.entries(filters).filter(([, v]) => v !== '' && v !== false)
        );
        const res = await productService.getProducts(activeFilters);
        if (res.success) {
          const content = Array.isArray(res.data) ? res.data : res.data?.content || [];
          setProducts(content);
        } else {
          setError(res.message || 'Failed to load products');
        }
      } catch (err) {
        console.error('Failed to fetch products:', err);
        setError('An error occurred while loading products. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  const handleFilterChange = (newFilters: Record<string, string | boolean>) => {
    setFilters(newFilters);
  };

  return (
    <PublicLayout>
      {/* Page header */}
      <div className="bg-white border-b border-base-200/70">
        <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-10 md:py-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] uppercase text-base-content/40 mb-2">
                Collections
              </p>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-base-content">
                All Products
              </h1>
              <p className="mt-2 text-base text-base-content/55 max-w-md">
                Discover our curated selection of smart fashion, crafted for the modern wardrobe.
              </p>
            </div>
            {!isLoading && products.length > 0 && (
              <p className="text-sm text-base-content/45 shrink-0 tabular-nums">
                {products.length} {products.length === 1 ? 'item' : 'items'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-8 md:py-10">
        <ProductFilters
          categories={categories}
          currentFilters={filters}
          onFilterChange={handleFilterChange}
        />

        {error ? (
          <div className="py-20 flex flex-col items-center gap-4 text-center">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-5 h-5 text-red-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm font-semibold text-base-content/70 mb-1">
                Something went wrong
              </p>
              <p className="text-sm text-base-content/45 max-w-xs">{error}</p>
            </div>
            <button
              onClick={() => setFilters({ ...filters })}
              className="h-9 px-5 rounded-full border border-base-200 text-[12px] font-semibold uppercase tracking-[0.07em] text-base-content/70 hover:border-base-300 hover:text-base-content transition-all"
            >
              Try Again
            </button>
          </div>
        ) : (
          <ProductGrid products={products} isLoading={isLoading} />
        )}
      </div>
    </PublicLayout>
  );
}
