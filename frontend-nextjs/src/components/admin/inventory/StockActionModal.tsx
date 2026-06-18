'use client';

import React, { useState, useEffect } from 'react';
import { VariantStockRow } from '@/types/inventory';
import { X, PackagePlus, AlertTriangle, SlidersHorizontal, type LucideIcon } from 'lucide-react';

export type StockActionType = 'STOCK_IN' | 'MARK_DAMAGED' | 'ADJUST';

interface StockActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  actionType: StockActionType;
  variant: VariantStockRow | null;
  onSubmit: (quantity: number, reason: string) => Promise<void>;
  isSubmitting: boolean;
}

interface ActionConfig {
  title: string;
  icon: LucideIcon;
  accent: string;
  buttonBg: string;
  buttonHover: string;
  iconBg: string;
  quantityLabel: string;
}

const actionConfig: Record<StockActionType, ActionConfig> = {
  STOCK_IN: {
    title: 'Stock In',
    icon: PackagePlus,
    accent: 'var(--spring-olive)',
    buttonBg: 'bg-[var(--spring-olive)]',
    buttonHover: 'hover:bg-[#3d4638]',
    iconBg: 'bg-[#edf2e8] text-[var(--spring-olive)]',
    quantityLabel: 'Quantity to add',
  },
  MARK_DAMAGED: {
    title: 'Mark Damaged',
    icon: AlertTriangle,
    accent: '#dc2626',
    buttonBg: 'bg-[#dc2626]',
    buttonHover: 'hover:bg-[#b91c1c]',
    iconBg: 'bg-[#fef2f2] text-[#dc2626]',
    quantityLabel: 'Damaged quantity',
  },
  ADJUST: {
    title: 'Adjust Stock',
    icon: SlidersHorizontal,
    accent: '#1d4ed8',
    buttonBg: 'bg-[#1d4ed8]',
    buttonHover: 'hover:bg-[#1e40af]',
    iconBg: 'bg-[#eff6ff] text-[#1d4ed8]',
    quantityLabel: 'New available quantity',
  },
};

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
        setQuantity('');
      }
      setReason('');
      setError('');
    }
  }, [isOpen, actionType, variant]);

  if (!isOpen || !variant) return null;

  const config = actionConfig[actionType];
  const Icon = config.icon;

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={isSubmitting ? undefined : onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md animate-[fadeSlideUp_0.25s_ease-out] overflow-hidden rounded-2xl border border-[#d9ddd1] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-3.5 border-b border-[#edf0e8] px-6 py-4">
          <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${config.iconBg}`}>
            <Icon className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <h3 className="text-base font-bold text-[#20251f]">{config.title}</h3>
            <p className="mt-0.5 text-xs text-[#7b8275]">Update inventory for this variant</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#596052] transition-colors hover:bg-[#f1f3ed] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Variant info */}
        <div className="mx-6 mt-5 rounded-xl bg-[#f8f9f5] p-4">
          <div className="flex items-center justify-between">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-[#20251f]">{variant.productName}</p>
              <code className="mt-1 inline-block rounded bg-white/70 px-2 py-0.5 font-mono text-[11px] font-medium text-[#596052]">
                {variant.sku}
              </code>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-4 border-t border-[#e6e8e1] pt-3">
            {variant.size && (
              <div className="text-xs">
                <span className="font-medium text-[#8e9687]">Size: </span>
                <span className="font-bold text-[#20251f]">{variant.size}</span>
              </div>
            )}
            {variant.color && (
              <div className="text-xs">
                <span className="font-medium text-[#8e9687]">Color: </span>
                <span className="font-bold text-[#20251f]">{variant.color}</span>
              </div>
            )}
            <div className="ml-auto text-xs">
              <span className="font-medium text-[#8e9687]">Current: </span>
              <span className="font-bold text-[#20251f]">{variant.availableQuantity}</span>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mx-6 mt-4 flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#dc2626]" />
            <p className="text-xs font-medium text-[#991b1b]">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 pb-6 pt-5">
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#6b7367]">
                {config.quantityLabel}
              </label>
              <input
                type="number"
                className="admin-input tabular-nums"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                disabled={isSubmitting}
                required
                autoFocus
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#6b7367]">
                Reason <span className="font-normal normal-case tracking-normal text-[#9ca194]">(optional)</span>
              </label>
              <textarea
                className="admin-input min-h-[5rem] resize-none"
                placeholder="E.g., newly arrived shipment, found broken in warehouse, stock count correction…"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                disabled={isSubmitting}
                rows={3}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="inline-flex h-10 items-center rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] transition-colors hover:bg-[#f1f3ed] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-bold text-white shadow-sm transition-all ${config.buttonBg} ${config.buttonHover} disabled:opacity-60`}
            >
              {isSubmitting ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Saving…
                </>
              ) : (
                <>
                  <Icon className="h-4 w-4" />
                  Confirm
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
