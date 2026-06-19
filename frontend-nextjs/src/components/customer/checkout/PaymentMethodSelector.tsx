import React from 'react';
import { PaymentMethod } from '@/types/payment';
import { BanknoteIcon, BuildingIcon } from 'lucide-react';

interface PaymentMethodSelectorProps {
  selectedMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  selectedMethod,
  onSelectMethod,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <label 
        className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
          selectedMethod === PaymentMethod.CASH_ON_DELIVERY 
            ? 'border-primary bg-primary/5 ring-1 ring-primary' 
            : 'border-base-200 hover:border-primary/50'
        }`}
      >
        <input 
          type="radio" 
          name="paymentMethod" 
          className="radio radio-primary mt-1" 
          checked={selectedMethod === PaymentMethod.CASH_ON_DELIVERY}
          onChange={() => onSelectMethod(PaymentMethod.CASH_ON_DELIVERY)}
        />
        <div className="flex flex-col">
          <div className="flex items-center gap-2 font-medium">
            <BanknoteIcon className="w-5 h-5 text-base-content/70" />
            Cash on Delivery
          </div>
          <p className="text-sm text-base-content/60 mt-1">
            Pay with cash upon delivery.
          </p>
        </div>
      </label>

      <label 
        className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
          selectedMethod === PaymentMethod.BANK_TRANSFER 
            ? 'border-primary bg-primary/5 ring-1 ring-primary' 
            : 'border-base-200 hover:border-primary/50'
        }`}
      >
        <input 
          type="radio" 
          name="paymentMethod" 
          className="radio radio-primary mt-1" 
          checked={selectedMethod === PaymentMethod.BANK_TRANSFER}
          onChange={() => onSelectMethod(PaymentMethod.BANK_TRANSFER)}
        />
        <div className="flex flex-col">
          <div className="flex items-center gap-2 font-medium">
            <BuildingIcon className="w-5 h-5 text-base-content/70" />
            Direct Bank Transfer
          </div>
          <p className="text-sm text-base-content/60 mt-1">
            Transfer funds directly to our bank account. Your order will be processed after payment clears.
          </p>
        </div>
      </label>
    </div>
  );
};
