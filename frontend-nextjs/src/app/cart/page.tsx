'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { cartService } from '@/services/cartService';
import { CartResponse } from '@/types/cart';
import { UserRole } from '@/types/auth';
import { ROUTES } from '@/constants/routes';
import { Spinner } from '@/components/ui/Spinner';
import { CartItemRow } from '@/components/customer/cart/CartItemRow';
import { CartSummary } from '@/components/customer/cart/CartSummary';
import { ShoppingBagIcon } from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingItems, setUpdatingItems] = useState<Set<string>>(new Set());
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    const fetchCart = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await cartService.getMyCart();
        if (res.success && res.data) {
          setCart(res.data);
        } else {
          if (res.message?.includes('not found')) {
            setCart(null);
          } else {
            setError(res.message || 'Failed to load cart');
          }
        }
      } catch (err) {
        const error = err as { response?: { status?: number } };
        if (error?.response?.status === 404) {
          setCart(null);
        } else {
          setError('An error occurred while loading your cart.');
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchCart();
  }, []);

  const handleUpdateQuantity = async (cartItemId: string, quantity: number) => {
    setUpdatingItems(prev => new Set(prev).add(cartItemId));
    try {
      const res = await cartService.updateCartItem(cartItemId, { quantity });
      if (res.success && res.data) {
        setCart(res.data);
      } else {
        // Show error toast or alert here if needed
        console.error(res.message || 'Failed to update quantity');
      }
    } catch (err) {
      console.error('Error updating quantity:', err);
    } finally {
      setUpdatingItems(prev => {
        const next = new Set(prev);
        next.delete(cartItemId);
        return next;
      });
    }
  };

  const handleRemoveItem = async (cartItemId: string) => {
    setUpdatingItems(prev => new Set(prev).add(cartItemId));
    try {
      const res = await cartService.removeCartItem(cartItemId);
      if (res.success && res.data) {
        setCart(res.data);
      }
    } catch (err) {
      console.error('Error removing item:', err);
    } finally {
      setUpdatingItems(prev => {
        const next = new Set(prev);
        next.delete(cartItemId);
        return next;
      });
    }
  };

  const handleClearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) return;
    
    setIsClearing(true);
    try {
      const res = await cartService.clearCart();
      if (res.success) {
        // Backend clear might return empty cart or void, we can refetch or set empty
        setCart(null);
      }
    } catch (err) {
      console.error('Error clearing cart:', err);
    } finally {
      setIsClearing(false);
    }
  };

  const hasItems = cart && cart.items && cart.items.length > 0;

  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <PublicLayout>
        <div className="bg-base-100 min-h-[60vh] py-10">
          <div className="container mx-auto px-4 lg:px-8">
            <h1 className="text-3xl font-playfair font-medium mb-8">Your Cart</h1>
            
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Spinner size="lg" />
              </div>
            ) : error ? (
              <div className="alert alert-error">
                <span>{error}</span>
                <button onClick={() => window.location.reload()} className="btn btn-sm btn-ghost">Retry</button>
              </div>
            ) : !hasItems ? (
              <div className="flex flex-col items-center justify-center py-20 text-center border border-base-200 rounded-xl bg-base-50/50">
                <div className="w-20 h-20 bg-base-200 rounded-full flex items-center justify-center mb-6">
                  <ShoppingBagIcon className="w-10 h-10 text-base-content/30" />
                </div>
                <h2 className="text-2xl font-medium mb-2">Your cart is empty</h2>
                <p className="text-base-content/60 mb-8 max-w-md">
                  Looks like you haven&apos;t added anything to your cart yet. Discover our latest arrivals and find something you love.
                </p>
                <Link href={ROUTES.PRODUCTS} className="btn btn-primary rounded-full px-8">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="flex flex-col lg:flex-row gap-10">
                <div className="flex-1">
                  <div className="flex flex-col">
                    {cart.items.map((item) => (
                      <CartItemRow
                        key={item.id}
                        item={item}
                        onUpdateQuantity={handleUpdateQuantity}
                        onRemove={handleRemoveItem}
                        isUpdating={updatingItems.has(item.id)}
                      />
                    ))}
                  </div>
                </div>
                <div className="w-full lg:w-[380px] shrink-0">
                  <CartSummary
                    cart={cart}
                    onClearCart={handleClearCart}
                    isClearing={isClearing}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </PublicLayout>
    </ProtectedRoute>
  );
}
