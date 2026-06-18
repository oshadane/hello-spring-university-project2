'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { StockManagerLayout } from '@/components/layout/StockManagerLayout';
import { Package, Search } from 'lucide-react';

export default function StockProductsPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER', 'STOCK_MANAGER']}>
      <StockManagerLayout>
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-base-content flex items-center gap-3">
                <Package className="h-7 w-7 text-[var(--spring-olive)]" />
                Products &amp; Inventory
              </h1>
              <p className="text-base-content/60 mt-1">
                Manage your product catalog and stock levels.
              </p>
            </div>
            <button className="px-5 py-2.5 bg-[var(--spring-green)] hover:bg-[var(--spring-green-dark)] text-white text-sm font-semibold rounded-lg transition-colors self-start">
              + Add Product
            </button>
          </div>

          {/* Search bar */}
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-base-content/40" />
            </div>
            <input
              type="text"
              placeholder="Search products by name or SKU..."
              className="h-10 w-full pl-10 pr-4 bg-white border border-base-200 rounded-lg text-sm placeholder:text-base-content/40 focus:outline-none focus:border-[var(--spring-green)] focus:ring-1 focus:ring-[var(--spring-green)]/30 transition-all"
            />
          </div>

          {/* Placeholder table */}
          <div className="bg-white rounded-xl border border-base-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-base-200 bg-base-200/30">
                    <th className="text-left px-4 py-3 font-semibold text-base-content/70">Product</th>
                    <th className="text-left px-4 py-3 font-semibold text-base-content/70">SKU</th>
                    <th className="text-left px-4 py-3 font-semibold text-base-content/70">Stock</th>
                    <th className="text-left px-4 py-3 font-semibold text-base-content/70">Status</th>
                    <th className="text-right px-4 py-3 font-semibold text-base-content/70">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center text-base-content/40">
                      Product list will be displayed here once connected to the backend API.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </StockManagerLayout>
    </ProtectedRoute>
  );
}
