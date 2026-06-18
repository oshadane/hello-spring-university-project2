import React from 'react';
import { VariantStockRow } from '@/types/inventory';
import { Edit, PackagePlus, AlertOctagon } from 'lucide-react';

interface InventoryStockTableProps {
  variants: VariantStockRow[];
  onStockIn: (variant: VariantStockRow) => void;
  onMarkDamaged: (variant: VariantStockRow) => void;
  onAdjust: (variant: VariantStockRow) => void;
}

export const InventoryStockTable: React.FC<InventoryStockTableProps> = ({
  variants,
  onStockIn,
  onMarkDamaged,
  onAdjust,
}) => {
  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-[#deded5]">
      <table className="table table-zebra w-full text-sm">
        <thead className="bg-[#f6f5ef] text-[#596052]">
          <tr>
            <th>Product</th>
            <th>SKU</th>
            <th>Size/Color</th>
            <th className="text-right">Available Qty</th>
            <th className="text-right">Damaged Qty</th>
            <th>Status</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {variants.length === 0 ? (
            <tr>
              <td colSpan={7} className="text-center py-8 text-[#6e7569]">
                No variants found matching your search criteria.
              </td>
            </tr>
          ) : (
            variants.map((variant) => {
              const { availableQuantity } = variant;
              let statusText = 'In Stock';
              let statusClass = 'badge-success';

              if (availableQuantity === 0) {
                statusText = 'Out of Stock';
                statusClass = 'badge-error';
              } else if (availableQuantity <= 5) {
                statusText = 'Low Stock';
                statusClass = 'badge-warning';
              }

              return (
                <tr key={variant.variantId}>
                  <td className="font-medium text-[#20251f]">{variant.productName}</td>
                  <td className="text-[#596052] font-mono text-xs">{variant.sku}</td>
                  <td>
                    {variant.size && <span className="badge badge-sm badge-ghost mr-1">{variant.size}</span>}
                    {variant.color && <span className="badge badge-sm badge-ghost">{variant.color}</span>}
                    {!variant.size && !variant.color && '-'}
                  </td>
                  <td className="text-right font-semibold">{variant.availableQuantity}</td>
                  <td className="text-right text-red-600">{variant.damagedQuantity || 0}</td>
                  <td>
                    <span className={`badge badge-sm ${statusClass}`}>{statusText}</span>
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => onStockIn(variant)}
                        className="btn btn-xs btn-ghost text-[var(--spring-olive)] hover:bg-[var(--spring-olive)]/10"
                        title="Stock In"
                      >
                        <PackagePlus className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onMarkDamaged(variant)}
                        className="btn btn-xs btn-ghost text-red-600 hover:bg-red-50"
                        title="Mark Damaged"
                      >
                        <AlertOctagon className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onAdjust(variant)}
                        className="btn btn-xs btn-ghost text-[#6e7569] hover:bg-gray-100"
                        title="Adjust Stock"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
