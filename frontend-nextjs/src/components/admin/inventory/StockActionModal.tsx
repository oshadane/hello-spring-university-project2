import React, { useState, useEffect } from 'react';
import { VariantStockRow } from '@/types/inventory';
import { X } from 'lucide-react';

export type StockActionType = 'STOCK_IN' | 'MARK_DAMAGED' | 'ADJUST';

interface StockActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionType: StockActionType;
  variant: VariantStockRow | null;
  onSubmit: (quantity: number, reason: string) => Promise<void>;
  isSubmitting: boolean;
}

export const StockActionModal: React.FC<StockActionModalProps> = ({
  isOpen,
  onClose,
  actionType,
  variant,
  onSubmit,
  isSubmitting,
}) => {
  const [quantity, setQuantity] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      if (actionType === 'ADJUST' && variant) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setQuantity(variant.availableQuantity.toString());
      } else {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setQuantity('');
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setReason('');
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setError('');
    }
  }, [isOpen, actionType, variant]);

  if (!isOpen || !variant) return null;

  const getTitle = () => {
    switch (actionType) {
      case 'STOCK_IN': return 'Stock In';
      case 'MARK_DAMAGED': return 'Mark Damaged';
      case 'ADJUST': return 'Adjust Stock';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const qtyNum = Number(quantity);
    if (isNaN(qtyNum)) {
      setError('Quantity must be a valid number.');
      return;
    }

    if (actionType === 'STOCK_IN' && qtyNum <= 0) {
      setError('Quantity must be greater than 0 for Stock In.');
      return;
    }

    if (actionType === 'MARK_DAMAGED') {
      if (qtyNum <= 0) {
        setError('Quantity must be greater than 0.');
        return;
      }
      if (qtyNum > variant.availableQuantity) {
        setError(`Cannot mark ${qtyNum} damaged. Only ${variant.availableQuantity} available.`);
        return;
      }
    }

    if (actionType === 'ADJUST' && qtyNum < 0) {
      setError('Available quantity cannot be negative.');
      return;
    }

    try {
      await onSubmit(qtyNum, reason);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during the stock operation.');
    }
  };

  return (
    <div className="modal modal-open">
      <div className="modal-box bg-white">
        <button
          className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
          onClick={onClose}
          disabled={isSubmitting}
        >
          <X className="w-4 h-4" />
        </button>
        <h3 className="font-bold text-lg text-[#20251f] mb-4">{getTitle()}</h3>
        
        <div className="bg-[#f6f5ef] p-4 rounded-lg mb-4 text-sm text-[#596052]">
          <p><span className="font-medium text-[#20251f]">Product:</span> {variant.productName}</p>
          <p><span className="font-medium text-[#20251f]">SKU:</span> {variant.sku}</p>
          <p><span className="font-medium text-[#20251f]">Current Available:</span> {variant.availableQuantity}</p>
        </div>

        {error && (
          <div className="alert alert-error text-sm rounded-lg py-2 px-3 mb-4">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium text-[#20251f]">
                {actionType === 'ADJUST' ? 'New Available Quantity' : 'Quantity'}
              </span>
            </label>
            <input
              type="number"
              className="input input-bordered w-full bg-white focus:outline-none focus:ring-2 focus:ring-[var(--spring-green)]"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="form-control">
            <label className="label">
              <span className="label-text font-medium text-[#20251f]">Reason (Optional)</span>
            </label>
            <textarea
              className="textarea textarea-bordered w-full bg-white focus:outline-none focus:ring-2 focus:ring-[var(--spring-green)]"
              placeholder="E.g., newly arrived shipment, found broken in warehouse, stock count correction..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={isSubmitting}
              rows={3}
            />
          </div>

          <div className="modal-action mt-6">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={`btn border-none text-white ${
                actionType === 'MARK_DAMAGED' 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-[var(--spring-olive)] hover:bg-[#3d4638]'
              }`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Saving...
                </>
              ) : (
                'Confirm'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
