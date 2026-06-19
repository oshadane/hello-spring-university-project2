'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ProductImageGallery } from '@/components/products/ProductImageGallery';
import { ProductVariantSelector } from '@/components/products/ProductVariantSelector';
import { productService } from '@/services/productService';
import { cartService } from '@/services/cartService';
import { Product } from '@/types/product';
import { ROUTES } from '@/constants/routes';
import { Spinner } from '@/components/ui/Spinner';
import { FavoriteButton } from '@/components/favorites/FavoriteButton';
import { QuantityControl } from '@/components/customer/cart/QuantityControl';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/types/auth';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.productId as string;
  const { user, role, isLoggedIn } = useAuth();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await productService.getProductById(productId);
        if (res.success && res.data) {
          setProduct(res.data);
          // Auto-select first variant
          if (res.data.variants && res.data.variants.length > 0) {
            setSelectedVariantId(res.data.variants[0].id);
          }
        } else {
          setError(res.message || 'Product not found');
        }
      } catch (err) {
        console.error('Failed to fetch product details:', err);
        setError('An error occurred while loading product details. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  const handleVariantSelect = (variantId: string) => {
    setSelectedVariantId(variantId);
    setQuantity(1); // Reset quantity when variant changes
    setSuccessMessage(null);
    setError(null);
  };

  const handleAddToCart = async () => {
    if (!selectedVariantId) return;
    
    if (!isLoggedIn || !user) {
      router.push(`${ROUTES.LOGIN}?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (role !== 'CUSTOMER') {
      setError('Only customers can add items to cart.');
      return;
    }

    setIsAddingToCart(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const res = await cartService.addCartItem({
        variantId: selectedVariantId,
        quantity,
      });

      if (res.success) {
        setSuccessMessage('Item added to cart successfully!');
        // Optionally reset quantity or leave as is
      } else {
        setError(res.message || 'Failed to add item to cart');
      }
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error?.response?.data?.message || 'An error occurred while adding to cart.');
    } finally {
      setIsAddingToCart(false);
    }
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

  if (error && !product) {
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

  const selectedVariant = product?.variants?.find(v => v.id === selectedVariantId);
  const priceToDisplay = selectedVariant?.price || product?.basePrice || 0;
  const availableQuantity = selectedVariant?.availableQuantity || 0;
  const isOutOfStock = availableQuantity === 0;

  return (
    <PublicLayout>
      <div className="bg-base-100 pb-16">
        {/* Breadcrumbs */}
        <div className="container mx-auto px-4 lg:px-8 py-4">
          <div className="text-sm breadcrumbs text-base-content/60">
            <ul>
              <li><Link href={ROUTES.HOME}>Home</Link></li>
              <li><Link href={ROUTES.PRODUCTS}>Products</Link></li>
              <li className="text-base-content font-medium">{product?.name}</li>
            </ul>
          </div>
        </div>

        <div className="container mx-auto px-4 lg:px-8 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            
            {/* Left: Images */}
            <div className="w-full">
              {product?.images && (
                <ProductImageGallery images={product.images} productName={product.name} />
              )}
            </div>

            {/* Right: Details */}
            <div className="flex flex-col gap-8 w-full max-w-xl">
              <div>
                {product?.category?.name && (
                  <p className="text-sm font-medium text-primary tracking-wider uppercase mb-2">
                    {product.category.name}
                  </p>
                )}
                <h1 className="text-3xl md:text-4xl font-playfair font-medium text-base-content mb-4">
                  {product?.name}
                </h1>
                <p className="text-2xl text-base-content/90 font-light">
                  ${priceToDisplay.toFixed(2)}
                </p>
              </div>

              <div className="divider my-0 h-[1px]"></div>

              {product?.variants && (
                <ProductVariantSelector 
                  variants={product.variants} 
                  selectedVariantId={selectedVariantId}
                  onVariantSelect={handleVariantSelect}
                />
              )}

              <div className="flex flex-col gap-4 mt-2">
                <div className="flex items-end gap-4 mb-2">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium text-base-content/80">Quantity</span>
                    <QuantityControl 
                      quantity={quantity} 
                      maxQuantity={availableQuantity} 
                      onQuantityChange={setQuantity}
                      disabled={isOutOfStock || isAddingToCart}
                    />
                  </div>
                  {isOutOfStock ? (
                    <span className="text-error font-medium text-sm mb-3">Out of Stock</span>
                  ) : availableQuantity <= 5 ? (
                    <span className="text-warning font-medium text-sm mb-3">Only {availableQuantity} left in stock!</span>
                  ) : null}
                </div>

                {error && product && (
                  <div className="alert alert-error text-sm rounded-lg p-3">
                    {error}
                  </div>
                )}
                {successMessage && (
                  <div className="alert alert-success text-sm rounded-lg p-3 flex justify-between">
                    <span>{successMessage}</span>
                    <Link href={ROUTES.CART} className="btn btn-sm btn-ghost underline">View Cart</Link>
                  </div>
                )}

                <button 
                  className="btn btn-primary w-full h-14 text-lg rounded-full"
                  disabled={!selectedVariantId || isOutOfStock || isAddingToCart}
                  onClick={handleAddToCart}
                >
                  {isAddingToCart ? <Spinner size="sm" /> : 'Add to Cart'}
                </button>
                <FavoriteButton
                  variantId={selectedVariantId}
                  className="btn btn-outline w-full h-14 text-lg rounded-full data-[favorited=true]:btn-primary disabled:cursor-not-allowed"
                >
                  Add to Favorites
                </FavoriteButton>
              </div>

              <div className="mt-8 flex flex-col gap-6">
                <div>
                  <h3 className="text-lg font-medium mb-2">Description</h3>
                  <p className="text-base-content/70 leading-relaxed whitespace-pre-wrap">
                    {product?.description || 'No description available for this product.'}
                  </p>
                </div>

                {(product?.material || product?.fitType || product?.targetGender || product?.careInstructions) && (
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
