'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { StockManagerLayout } from '@/components/layout/StockManagerLayout';
import { InventoryManagement } from '@/components/admin/inventory/InventoryManagement';

export default function StockManagerInventoryPage() {
  return (
    <ProtectedRoute allowedRoles={['STOCK_MANAGER']}>
      <StockManagerLayout>
        <InventoryManagement />
      </StockManagerLayout>
    </ProtectedRoute>
  );
}
