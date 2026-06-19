import React from 'react';
import Link from 'next/link';
import { Trash2Icon } from 'lucide-react';
import { CartItem } from '@/types/cart';
import { ROUTES } from '@/constants/routes';
import { QuantityControl } from './QuantityControl';

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemove: (id: string) => void;
  isUpdating?: boolean;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  onUpdateQuantity,
  onRemove,
  isUpdating = false,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4 py-4 border-b border-base-200 last:border-0 relative">
      <Link href={`${ROUTES.PRODUCTS}/${item.productId}`} className="shrink-0">
        <div className="w-24 h-32 bg-base-200 rounded-md overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl || '/assets/placeholder.png'}
            alt={item.productName}
            className="w-full h-full object-cover"
          />
        </div>
      </Link>
      
      <div className="flex-1 flex flex-col justify-between">
        <div className="flex justify-between items-start gap-4">
          <div>
            <h3 className="font-medium text-base-content line-clamp-2">
              <Link href={`${ROUTES.PRODUCTS}/${item.productId}`} className="hover:underline">
                {item.productName}
              </Link>
            </h3>
            <p className="text-sm text-base-content/60 mt-1">
              {item.color} / {item.size}
            </p>
            <p className="text-sm text-base-content/60">SKU: {item.sku}</p>
          </div>
          <div className="text-right">
            <p className="font-semibold text-lg">${item.unitPrice.toFixed(2)}</p>
          </div>
        </div>

        <div className="flex justify-between items-end mt-4 sm:mt-0">
          <div className="flex flex-col gap-1">
            <QuantityControl
              quantity={item.quantity}
              maxQuantity={item.availableQuantity}
              onQuantityChange={(q) => onUpdateQuantity(item.id, q)}
              disabled={isUpdating}
            />
            {item.availableQuantity < item.quantity && (
              <span className="text-error text-xs font-medium">
                Only {item.availableQuantity} left!
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <p className="font-medium text-base-content/80">
              Total: ${(item.unitPrice * item.quantity).toFixed(2)}
            </p>
            <button
              onClick={() => onRemove(item.id)}
              disabled={isUpdating}
              className="btn btn-ghost btn-sm btn-square text-base-content/50 hover:text-error hover:bg-error/10"
              aria-label="Remove item"
            >
              <Trash2Icon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
