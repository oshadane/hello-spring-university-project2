'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ProductImageGallery } from '@/components/products/ProductImageGallery';
import { ProductVariantSelector } from '@/components/products/ProductVariantSelector';
import { productService } from '@/services/productService';
import { Product } from '@/types/product';
import { ROUTES } from '@/constants/routes';
import { Spinner } from '@/components/ui/Spinner';

export default function ProductSkuPage() {
  const params = useParams();
  const sku = params.sku as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await productService.getProductBySku(sku);
        if (res.success && res.data) {
          setProduct(res.data);
          // Auto-select the variant that matches the SKU
          const variantMatch = res.data.variants?.find(v => v.sku === sku);
          if (variantMatch) {
            setSelectedVariantId(variantMatch.id);
          } else if (res.data.variants && res.data.variants.length > 0) {
            setSelectedVariantId(res.data.variants[0].id);
          }
        } else {
          setError(res.message || 'Product not found');
        }
      } catch (err) {
        console.error('Failed to fetch product details by SKU:', err);
        setError('An error occurred while loading product details. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    if (sku) {
      fetchProduct();
    }
  }, [sku]);

  const handleVariantSelect = (variantId: string) => {
    setSelectedVariantId(variantId);
  };

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Spinner size="lg" />
        </div>
      </PublicLayout>
    );
  }

  if (error || !product) {
    return (
      <PublicLayout>
        <div className="container mx-auto px-4 py-20 flex flex-col items-center text-center">
          <div className="max-w-md">
            <h2 className="text-2xl font-bold mb-4">Oops!</h2>
            <p className="text-base-content/70 mb-8">{error || 'Product not found'}</p>
            <Link href={ROUTES.PRODUCTS} className="btn btn-primary">
              Back to Products
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const selectedVariant = product.variants?.find(v => v.id === selectedVariantId);
  const priceToDisplay = selectedVariant?.price || product.basePrice;

  return (
    <PublicLayout>
      <div className="bg-base-100 pb-16">
        {/* Breadcrumbs */}
        <div className="container mx-auto px-4 lg:px-8 py-4">
          <div className="text-sm breadcrumbs text-base-content/60">
            <ul>
              <li><Link href={ROUTES.HOME}>Home</Link></li>
              <li><Link href={ROUTES.PRODUCTS}>Products</Link></li>
              <li className="text-base-content font-medium">{product.name}</li>
            </ul>
          </div>
        </div>

        <div className="container mx-auto px-4 lg:px-8 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            
            {/* Left: Images */}
            <div className="w-full">
              <ProductImageGallery images={product.images} productName={product.name} />
            </div>

            {/* Right: Details */}
            <div className="flex flex-col gap-8 w-full max-w-xl">
              <div>
                {product.category?.name && (
                  <p className="text-sm font-medium text-primary tracking-wider uppercase mb-2">
                    {product.category.name}
                  </p>
                )}
                <h1 className="text-3xl md:text-4xl font-playfair font-medium text-base-content mb-4">
                  {product.name}
                </h1>
                <p className="text-2xl text-base-content/90 font-light">
                  ${priceToDisplay.toFixed(2)}
                </p>
              </div>

              <div className="divider my-0 h-[1px]"></div>

              <ProductVariantSelector 
                variants={product.variants} 
                selectedVariantId={selectedVariantId}
                onVariantSelect={handleVariantSelect}
              />

              <div className="flex flex-col gap-4 mt-4">
                <button 
                  className="btn btn-primary w-full h-14 text-lg rounded-full"
                  disabled={true}
                >
                  Add to Cart (Coming Soon)
                </button>
                <button 
                  className="btn btn-outline w-full h-14 text-lg rounded-full"
                  onClick={() => alert("Favorites feature coming soon!")}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 mr-2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                  </svg>
                  Add to Favorites
                </button>
              </div>

              <div className="mt-8 flex flex-col gap-6">
                <div>
                  <h3 className="text-lg font-medium mb-2">Description</h3>
                  <p className="text-base-content/70 leading-relaxed whitespace-pre-wrap">
                    {product.description || 'No description available for this product.'}
                  </p>
                </div>

                {(product.material || product.fitType || product.targetGender || product.careInstructions) && (
                  <div>
                    <h3 className="text-lg font-medium mb-3">Product Details</h3>
                    <ul className="flex flex-col gap-2 text-base-content/70">
                      {product.material && <li><span className="font-medium text-base-content/90 mr-2">Material:</span> {product.material}</li>}
                      {product.fitType && <li><span className="font-medium text-base-content/90 mr-2">Fit:</span> {product.fitType}</li>}
                      {product.targetGender && <li><span className="font-medium text-base-content/90 mr-2">Gender:</span> {product.targetGender}</li>}
                      {product.careInstructions && <li><span className="font-medium text-base-content/90 mr-2">Care:</span> {product.careInstructions}</li>}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
