import React from 'react';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { CartResponse } from '@/types/cart';

interface CartSummaryProps {
  cart: CartResponse;
  onClearCart: () => void;
  isClearing?: boolean;
}

export const CartSummary: React.FC<CartSummaryProps> = ({
  cart,
  onClearCart,
  isClearing = false,
}) => {
  const hasItems = cart.items && cart.items.length > 0;
  // Calculate if any item exceeds available quantity
  const hasStockIssues = cart.items?.some(item => item.quantity > item.availableQuantity);

  return (
    <div className="bg-base-100 p-6 rounded-xl border border-base-200 shadow-sm sticky top-24">
      <h2 className="text-xl font-semibold mb-4 border-b border-base-200 pb-4">Order Summary</h2>
      
      <div className="flex justify-between items-center mb-3">
        <span className="text-base-content/70">Subtotal ({cart.totalItems} items)</span>
        <span className="font-medium">${cart.subtotal.toFixed(2)}</span>
      </div>
      
      <div className="flex justify-between items-center mb-6 text-sm text-base-content/60">
        <span>Shipping & taxes</span>
        <span>Calculated at checkout</span>
      </div>
      
      <div className="border-t border-base-200 pt-4 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-lg font-medium">Estimated Total</span>
          <span className="text-2xl font-bold">${cart.subtotal.toFixed(2)}</span>
        </div>
      </div>

      {hasStockIssues && (
        <div className="alert alert-warning text-sm p-3 mb-4 rounded-lg">
          Some items in your cart have stock issues. Please review before proceeding.
        </div>
      )}

      <div className="flex flex-col gap-3">
        <Link 
          href={ROUTES.CHECKOUT}
          className={`btn btn-primary w-full ${!hasItems || hasStockIssues ? 'btn-disabled' : ''}`}
        >
          Proceed to Checkout
        </Link>
        
        {hasItems && (
          <button
            onClick={onClearCart}
            disabled={isClearing}
            className="btn btn-ghost w-full text-base-content/70 hover:text-error"
          >
            {isClearing ? 'Clearing...' : 'Clear Cart'}
          </button>
        )}
        
        <Link href={ROUTES.PRODUCTS} className="btn btn-outline w-full">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};
