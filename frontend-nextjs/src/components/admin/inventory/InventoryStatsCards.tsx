import React from 'react';
import { Package, AlertTriangle, XCircle, Wrench } from 'lucide-react';

interface InventoryStatsCardsProps {
  totalAvailable: number;
  lowStockCount: number;
  outOfStockCount: number;
  damagedCount: number;
}

export const InventoryStatsCards: React.FC<InventoryStatsCardsProps> = ({
  totalAvailable,
  lowStockCount,
  outOfStockCount,
  damagedCount,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#deded5] flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--spring-olive)]/10 text-[var(--spring-olive)]">
          <Package className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-[#6e7569]">Total Available</p>
          <p className="text-2xl font-bold text-[#20251f]">{totalAvailable}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#deded5] flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-orange-100 text-orange-600">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-[#6e7569]">Low Stock</p>
          <p className="text-2xl font-bold text-[#20251f]">{lowStockCount}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#deded5] flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-100 text-red-600">
          <XCircle className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-[#6e7569]">Out of Stock</p>
          <p className="text-2xl font-bold text-[#20251f]">{outOfStockCount}</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-[#deded5] flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-600">
          <Wrench className="h-6 w-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-[#6e7569]">Damaged</p>
          <p className="text-2xl font-bold text-[#20251f]">{damagedCount}</p>
        </div>
      </div>
    </div>
  );
};
