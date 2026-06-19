'use client';

import React from 'react';
import { MinusIcon, PlusIcon } from 'lucide-react';

interface QuantityControlProps {
  quantity: number;
  maxQuantity?: number;
  onQuantityChange: (newQuantity: number) => void;
  disabled?: boolean;
}

export const QuantityControl: React.FC<QuantityControlProps> = ({
  quantity,
  maxQuantity,
  onQuantityChange,
  disabled = false,
}) => {
  const handleDecrement = () => {
    if (quantity > 1) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (maxQuantity === undefined || quantity < maxQuantity) {
      onQuantityChange(quantity + 1);
    }
  };

  return (
    <div className="flex items-center border border-base-300 rounded-lg overflow-hidden w-fit">
      <button
        type="button"
        onClick={handleDecrement}
        disabled={disabled || quantity <= 1}
        className="p-2 hover:bg-base-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Decrease quantity"
      >
        <MinusIcon className="w-4 h-4" />
      </button>
      <div className="w-12 text-center font-medium text-sm">
        {quantity}
      </div>
      <button
        type="button"
        onClick={handleIncrement}
        disabled={disabled || (maxQuantity !== undefined && quantity >= maxQuantity)}
        className="p-2 hover:bg-base-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        aria-label="Increase quantity"
      >
        <PlusIcon className="w-4 h-4" />
      </button>
    </div>
  );
};
