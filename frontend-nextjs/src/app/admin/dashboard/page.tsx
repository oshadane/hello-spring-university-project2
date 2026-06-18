'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { LayoutDashboard, Users, Package, TrendingUp, Calendar } from 'lucide-react';

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER']}>
      <AdminLayout>
        <div className="space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold text-base-content flex items-center gap-3">
              <LayoutDashboard className="h-7 w-7 text-[var(--spring-olive)]" />
              Dashboard
            </h1>
            <p className="text-base-content/60 mt-1">
              Welcome back! Here&apos;s an overview of your store.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Products', value: '—', icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
              { label: 'Active Customers', value: '—', icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { label: 'Appointments Today', value: '—', icon: Calendar, color: 'text-amber-600', bg: 'bg-amber-50' },
              { label: 'Revenue', value: '—', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white rounded-xl border border-base-200 p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2.5 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`h-5 w-5 ${stat.color}`} strokeWidth={2} />
                  </div>
                </div>
                <p className="text-2xl font-bold text-base-content">{stat.value}</p>
                <p className="text-sm text-base-content/50 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Placeholder content */}
          <div className="bg-white rounded-xl border border-base-200 p-8 text-center">
            <p className="text-base-content/40 text-sm">
              Dashboard analytics will be displayed here once connected to the backend API.
            </p>
          </div>
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
}
