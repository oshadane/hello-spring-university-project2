'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { cartService } from '@/services/cartService';
import { orderService } from '@/services/orderService';
import { paymentService } from '@/services/paymentService';
import { CartResponse } from '@/types/cart';
import { PaymentMethod } from '@/types/payment';
import { UserRole } from '@/types/auth';
import { ROUTES } from '@/constants/routes';
import { Spinner } from '@/components/ui/Spinner';
import { CheckoutSummary } from '@/components/customer/checkout/CheckoutSummary';
import { PaymentMethodSelector } from '@/components/customer/checkout/PaymentMethodSelector';

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [customerNote, setCustomerNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.CASH_ON_DELIVERY);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await cartService.getMyCart();
        if (res.success && res.data) {
          if (!res.data.items || res.data.items.length === 0) {
            router.replace(ROUTES.CART);
            return;
          }
          setCart(res.data);
        } else {
          router.replace(ROUTES.CART);
        }
      } catch (err) {
        console.error('Failed to load cart for checkout:', err);
        router.replace(ROUTES.CART);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCart();
  }, [router]);

  const handlePlaceOrder = async () => {
    if (!cart) return;
    setIsPlacingOrder(true);
    setError(null);

    try {
      // 1. Create order
      const orderRes = await orderService.createOrderFromCart({
        customerNote: customerNote.trim() || undefined
      });

      if (!orderRes.success || !orderRes.data) {
        setError(orderRes.message || 'Failed to create order');
        setIsPlacingOrder(false);
        return;
      }

      const orderId = orderRes.data.id;

      // 2. Create manual payment
      const paymentRes = await paymentService.createManualPayment({
        orderId,
        paymentMethod
      });

      if (!paymentRes.success) {
        // Order created but payment failed
        setError(paymentRes.message || 'Failed to initialize payment. You can retry from your orders page.');
        setIsPlacingOrder(false);
        // We could redirect to the order page anyway
        setTimeout(() => router.push(`${ROUTES.ORDERS}/${orderId}`), 2000);
        return;
      }

      // Success
      router.push(`${ROUTES.ORDERS}/${orderId}`);

    } catch (err) {
      console.error('Checkout error:', err);
      const e = err as { response?: { data?: { message?: string } } };
      setError(e?.response?.data?.message || 'An unexpected error occurred during checkout.');
      setIsPlacingOrder(false);
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['CUSTOMER']}>
        <PublicLayout>
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <Spinner size="lg" />
          </div>
        </PublicLayout>
      </ProtectedRoute>
    );
  }

  if (!cart) return null;

  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <PublicLayout>
        <div className="bg-base-100 min-h-[60vh] py-10">
          <div className="container mx-auto px-4 lg:px-8">
            <h1 className="text-3xl font-playfair font-medium mb-8">Checkout</h1>
            
            {error && (
              <div className="alert alert-error mb-6">
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-col lg:flex-row gap-10">
              <div className="flex-1 flex flex-col gap-8">
                {/* Contact / Delivery info could go here in a real app */}
                
                {/* Note */}
                <section>
                  <h2 className="text-xl font-medium mb-4">Order Note (Optional)</h2>
                  <textarea
                    value={customerNote}
                    onChange={(e) => setCustomerNote(e.target.value)}
                    placeholder="Notes about your order, e.g. special notes for delivery."
                    className="textarea textarea-bordered w-full h-24"
                    disabled={isPlacingOrder}
                  />
                </section>

                {/* Payment Method */}
                <section>
                  <h2 className="text-xl font-medium mb-4">Payment Method</h2>
                  <PaymentMethodSelector
                    selectedMethod={paymentMethod}
                    onSelectMethod={setPaymentMethod}
                  />
                </section>
                
              </div>

              <div className="w-full lg:w-[400px] shrink-0 flex flex-col gap-6">
                <CheckoutSummary cart={cart} />
                
                <button
                  onClick={handlePlaceOrder}
                  disabled={isPlacingOrder}
                  className="btn btn-primary w-full h-14 text-lg"
                >
                  {isPlacingOrder ? <Spinner size="sm" /> : 'Place Order'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </PublicLayout>
    </ProtectedRoute>
  );
}
