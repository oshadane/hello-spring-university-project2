import React from 'react';
import { CartResponse } from '@/types/cart';

interface CheckoutSummaryProps {
  cart: CartResponse;
}

export const CheckoutSummary: React.FC<CheckoutSummaryProps> = ({ cart }) => {
  return (
    <div className="bg-base-100 p-6 rounded-xl border border-base-200 shadow-sm">
      <h2 className="text-xl font-semibold mb-6 border-b border-base-200 pb-4">Order Summary</h2>
      
      <div className="flex flex-col gap-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
        {cart.items?.map(item => (
          <div key={item.id} className="flex justify-between items-start gap-4">
            <div className="flex gap-3">
              <div className="w-16 h-16 bg-base-200 rounded overflow-hidden shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={item.imageUrl || '/assets/placeholder.png'} 
                  alt={item.productName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-medium text-sm line-clamp-1">{item.productName}</span>
                <span className="text-xs text-base-content/60">{item.color} / {item.size}</span>
                <span className="text-xs text-base-content/60">Qty: {item.quantity}</span>
              </div>
            </div>
            <span className="font-medium text-sm whitespace-nowrap">
              ${(item.unitPrice * item.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-base-200 pt-4 flex flex-col gap-2 text-sm">
        <div className="flex justify-between text-base-content/70">
          <span>Subtotal</span>
          <span>${cart.subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-base-content/70">
          <span>Shipping</span>
          <span>Free</span>
        </div>
        <div className="flex justify-between font-medium text-lg mt-2 pt-2 border-t border-base-200">
          <span>Total</span>
          <span>${cart.subtotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};
