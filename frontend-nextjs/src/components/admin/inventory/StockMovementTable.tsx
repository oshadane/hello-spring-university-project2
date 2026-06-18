import React from 'react';
import { StockMovement, StockMovementType } from '@/types/inventory';

interface StockMovementTableProps {
  movements: StockMovement[];
  isLoading: boolean;
}

const getMovementTypeBadge = (type: StockMovementType) => {
  switch (type) {
    case 'STOCK_IN':
      return <span className="badge badge-sm badge-success">Stock In</span>;
    case 'DAMAGED':
      return <span className="badge badge-sm bg-orange-100 text-orange-800 border-none">Damaged</span>;
    case 'ADJUSTMENT':
      return <span className="badge badge-sm badge-info">Adjustment</span>;
    case 'STOCK_OUT':
      return <span className="badge badge-sm badge-error">Stock Out</span>;
    case 'RETURNED':
      return <span className="badge badge-sm badge-success badge-outline">Returned</span>;
    case 'RESERVED':
      return <span className="badge badge-sm badge-warning badge-outline">Reserved</span>;
    case 'RESERVATION_RELEASED':
      return <span className="badge badge-sm badge-ghost">Released</span>;
    default:
      return <span className="badge badge-sm">{type}</span>;
  }
};

export const StockMovementTable: React.FC<StockMovementTableProps> = ({ movements, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-[#deded5] flex justify-center">
        <span className="loading loading-spinner loading-md text-[var(--spring-olive)]"></span>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-[#deded5]">
      <table className="table table-zebra w-full text-sm">
        <thead className="bg-[#f6f5ef] text-[#596052]">
          <tr>
            <th>Date / Time</th>
            <th>Product / SKU</th>
            <th>Type</th>
            <th className="text-right">Qty</th>
            <th>Reason</th>
            <th>Performed By</th>
          </tr>
        </thead>
        <tbody>
          {movements.length === 0 ? (
            <tr>
              <td colSpan={6} className="text-center py-8 text-[#6e7569]">
                No recent stock movements found.
              </td>
            </tr>
          ) : (
            movements.map((movement) => (
              <tr key={movement.id}>
                <td className="whitespace-nowrap text-[#596052]">
                  {new Date(movement.createdAt).toLocaleString()}
                </td>
                <td>
                  {movement.productName ? (
                    <span className="font-medium text-[#20251f] block">{movement.productName}</span>
                  ) : null}
                  <span className="text-xs text-[#596052] font-mono">{movement.sku || movement.variantId}</span>
                </td>
                <td>{getMovementTypeBadge(movement.movementType)}</td>
                <td className="text-right font-semibold">
                  <span className={movement.quantity > 0 ? 'text-green-600' : movement.quantity < 0 ? 'text-red-600' : ''}>
                    {movement.quantity > 0 ? `+${movement.quantity}` : movement.quantity}
                  </span>
                </td>
                <td className="max-w-[200px] truncate" title={movement.reason || ''}>
                  {movement.reason || '-'}
                </td>
                <td className="text-[#596052]">{movement.performedBy || 'System'}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
