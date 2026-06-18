'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { InventoryManagement } from '@/components/admin/inventory/InventoryManagement';

export default function AdminInventoryPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER']}>
      <AdminLayout>
        <InventoryManagement />
      </AdminLayout>
    </ProtectedRoute>
  );
}
