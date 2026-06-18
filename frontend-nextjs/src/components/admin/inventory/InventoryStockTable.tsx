'use client';

import React from 'react';
import { VariantStockRow } from '@/types/inventory';
import { Edit, PackagePlus, AlertOctagon, Package, ArrowUpDown } from 'lucide-react';

interface InventoryStockTableProps {
  variants: VariantStockRow[];
  onStockIn: (variant: VariantStockRow) => void;
  onMarkDamaged: (variant: VariantStockRow) => void;
  onAdjust: (variant: VariantStockRow) => void;
}

function getStockStatus(qty: number): { text: string; classes: string } {
  if (qty === 0) {
    return {
      text: 'Out of Stock',
      classes: 'bg-[#fef2f2] text-[#991b1b] border border-[#fecaca]',
    };
  }
  if (qty <= 5) {
    return {
      text: 'Low Stock',
      classes: 'bg-[#fffbeb] text-[#92400e] border border-[#fde68a]',
    };
  }
  return {
    text: 'In Stock',
    classes: 'bg-[#ecfdf5] text-[#065f46] border border-[#a7f3d0]',
  };
}

export const InventoryStockTable: React.FC<InventoryStockTableProps> = ({
  variants,
  onStockIn,
  onMarkDamaged,
  onAdjust,
}) => {
  if (variants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#d9ddd1] bg-white px-6 py-16 shadow-sm">
        <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#f1f3ed] text-[#8e9687]">
          <Package className="h-6 w-6" />
        </span>
        <p className="mt-4 text-base font-bold text-[#2f352d]">No variants found</p>
        <p className="mt-1 max-w-xs text-center text-sm text-[#7b8275]">
          Adjust the search or filter criteria to see inventory items.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* ── Desktop / Tablet table ── */}
      <div className="hidden overflow-hidden rounded-xl border border-[#d9ddd1] bg-white shadow-sm md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#e1e4dc] bg-[#f8f9f5]">
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#7b8275]">Product</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#7b8275]">SKU</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#7b8275]">Variant</th>
                <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-[#7b8275]">Available</th>
                <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-[#7b8275]">Damaged</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#7b8275]">Status</th>
                <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-[#7b8275]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf0e8]">
              {variants.map((variant) => {
                const status = getStockStatus(variant.availableQuantity);
                return (
                  <tr
                    key={variant.variantId}
                    className="transition-colors duration-150 hover:bg-[#fbfbf8]"
                  >
                    <td className="px-5 py-4">
                      <p className="max-w-[200px] truncate font-semibold text-[#20251f]">{variant.productName}</p>
                    </td>
                    <td className="px-5 py-4">
                      <code className="rounded bg-[#f1f3ed] px-2 py-0.5 font-mono text-xs font-medium text-[#596052]">
                        {variant.sku}
                      </code>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {variant.size && (
                          <span className="inline-flex items-center rounded-md bg-[#f1f3ed] px-2 py-0.5 text-xs font-semibold text-[#4c5c44]">
                            {variant.size}
                          </span>
                        )}
                        {variant.color && (
                          <span className="inline-flex items-center rounded-md bg-[#f1f3ed] px-2 py-0.5 text-xs font-semibold text-[#4c5c44]">
                            {variant.color}
                          </span>
                        )}
                        {!variant.size && !variant.color && (
                          <span className="text-xs text-[#9ca194]">—</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className="text-sm font-bold tabular-nums text-[#20251f]">
                        {variant.availableQuantity.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className={`text-sm font-semibold tabular-nums ${(variant.damagedQuantity || 0) > 0 ? 'text-[#dc2626]' : 'text-[#9ca194]'}`}>
                        {(variant.damagedQuantity || 0).toLocaleString()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${status.classes}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {status.text}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onStockIn(variant)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--spring-olive)] transition-colors hover:bg-[#edf2e8]"
                          title="Stock In"
                        >
                          <PackagePlus className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onMarkDamaged(variant)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8a4039] transition-colors hover:bg-[#f8e9e6]"
                          title="Mark Damaged"
                        >
                          <AlertOctagon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onAdjust(variant)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-[#596052] transition-colors hover:bg-[#f1f3ed]"
                          title="Adjust Stock"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table footer */}
        <div className="flex items-center justify-between border-t border-[#edf0e8] bg-[#fbfcf9] px-5 py-3">
          <p className="text-xs font-medium text-[#7b8275]">
            Showing <span className="font-bold text-[#20251f]">{variants.length}</span> variant{variants.length !== 1 && 's'}
          </p>
          <div className="flex items-center gap-1 text-xs text-[#9ca194]">
            <ArrowUpDown className="h-3 w-3" />
            <span>Scroll for more columns</span>
          </div>
        </div>
      </div>

      {/* ── Mobile card view ── */}
      <div className="space-y-3 md:hidden">
        {variants.map((variant) => {
          const status = getStockStatus(variant.availableQuantity);
          return (
            <div
              key={variant.variantId}
              className="rounded-xl border border-[#d9ddd1] bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
            >
              {/* Header row */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#20251f]">{variant.productName}</p>
                  <code className="mt-1 inline-block rounded bg-[#f1f3ed] px-2 py-0.5 font-mono text-[10px] font-medium text-[#596052]">
                    {variant.sku}
                  </code>
                </div>
                <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${status.classes}`}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {status.text}
                </span>
              </div>

              {/* Variant tags */}
              {(variant.size || variant.color) && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {variant.size && (
                    <span className="rounded-md bg-[#f1f3ed] px-2 py-0.5 text-xs font-semibold text-[#4c5c44]">
                      {variant.size}
                    </span>
                  )}
                  {variant.color && (
                    <span className="rounded-md bg-[#f1f3ed] px-2 py-0.5 text-xs font-semibold text-[#4c5c44]">
                      {variant.color}
                    </span>
                  )}
                </div>
              )}

              {/* Quantities */}
              <div className="mt-3 grid grid-cols-2 gap-3 rounded-lg bg-[#f8f9f5] p-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8e9687]">Available</p>
                  <p className="mt-0.5 text-lg font-bold tabular-nums text-[#20251f]">
                    {variant.availableQuantity.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#8e9687]">Damaged</p>
                  <p className={`mt-0.5 text-lg font-bold tabular-nums ${(variant.damagedQuantity || 0) > 0 ? 'text-[#dc2626]' : 'text-[#9ca194]'}`}>
                    {(variant.damagedQuantity || 0).toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-3 flex items-center gap-2 border-t border-[#edf0e8] pt-3">
                <button
                  onClick={() => onStockIn(variant)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#edf2e8] px-3 py-2 text-xs font-bold text-[var(--spring-olive)] transition-colors hover:bg-[#dce6d5]"
                >
                  <PackagePlus className="h-3.5 w-3.5" />
                  Stock In
                </button>
                <button
                  onClick={() => onMarkDamaged(variant)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#f8e9e6] px-3 py-2 text-xs font-bold text-[#8a4039] transition-colors hover:bg-[#f0d6d2]"
                >
                  <AlertOctagon className="h-3.5 w-3.5" />
                  Damaged
                </button>
                <button
                  onClick={() => onAdjust(variant)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#f1f3ed] px-3 py-2 text-xs font-bold text-[#596052] transition-colors hover:bg-[#e4e7df]"
                >
                  <Edit className="h-3.5 w-3.5" />
                  Adjust
                </button>
              </div>
            </div>
          );
        })}

        {/* Mobile footer */}
        <p className="text-center text-xs font-medium text-[#9ca194]">
          {variants.length} variant{variants.length !== 1 && 's'}
        </p>
      </div>
    </>
  );
};
