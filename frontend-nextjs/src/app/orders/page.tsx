'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CustomerPortalSidebar } from '@/components/layout/CustomerPortalSidebar';
import { orderService } from '@/services/orderService';
import { OrderResponse } from '@/types/order';
import { ROUTES } from '@/constants/routes';
import { Spinner } from '@/components/ui/Spinner';
import { OrderStatusBadge } from '@/components/customer/orders/OrderStatusBadge';
import { PackageIcon, ChevronRight } from 'lucide-react';

type OrderTab = 'ALL' | 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';

export default function OrdersPage() {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <div className="min-h-screen flex flex-col bg-[#fafbf9]">
        <Navbar />
        <OrdersContent />
        <Footer />
      </div>
    </ProtectedRoute>
  );
}

function OrdersContent() {
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<OrderTab>('ALL');

  useEffect(() => {
    const fetchOrders = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await orderService.getMyOrders();
        if (res.success && res.data) {
          const data = res.data as { content?: OrderResponse[] } | OrderResponse[];
          if ('content' in data && data.content) {
            setOrders(data.content);
          } else if (Array.isArray(data)) {
            setOrders(data);
          } else {
            setOrders([]);
          }
        } else {
          setError(res.message || 'Failed to load orders');
        }
      } catch (err) {
        const error = err as { response?: { data?: { message?: string } } };
        setError(error?.response?.data?.message || 'An error occurred while loading your orders.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'PENDING') {
      return order.status === 'PENDING_PAYMENT' || order.status === 'PENDING_BANK_TRANSFER';
    }
    if (activeTab === 'PROCESSING') {
      return order.status === 'CONFIRMED' || order.status === 'PROCESSING' || order.status === 'READY_FOR_PICKUP';
    }
    if (activeTab === 'COMPLETED') {
      return order.status === 'COMPLETED';
    }
    if (activeTab === 'CANCELLED') {
      return order.status === 'CANCELLED';
    }
    return true;
  });

  const TABS: { id: OrderTab; label: string }[] = [
    { id: 'ALL', label: 'All Orders' },
    { id: 'PENDING', label: 'Pending' },
    { id: 'PROCESSING', label: 'Processing' },
    { id: 'COMPLETED', label: 'Completed' },
    { id: 'CANCELLED', label: 'Cancelled' },
  ];

  return (
    <main className="flex-grow">
      <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <CustomerPortalSidebar />

          <div className="min-w-0 flex-grow">
            <div className="mb-8 lg:mb-10">
              <Link
                href={ROUTES.CUSTOMER_PORTAL}
                className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70 transition-colors hover:text-[var(--spring-olive)]"
              >
                <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                Back to portal
              </Link>
              <h1 className="text-3xl lg:text-4xl font-[family-name:var(--font-playfair)] font-bold tracking-tight text-base-content">
                My Orders
              </h1>
              <p className="mt-2 text-[15px] leading-6 text-base-content/55">
                View and manage your recent orders, track their status, or review past purchases.
              </p>
            </div>

            {/* Tabs */}
            <div className="flex overflow-x-auto gap-2 mb-6 pb-2 scrollbar-hide">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[var(--spring-olive)] text-white'
                      : 'bg-base-200/50 text-base-content/60 hover:bg-base-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="flex justify-center py-20 bg-white rounded-2xl border border-base-200/70 shadow-sm">
                <Spinner size="lg" />
              </div>
            ) : error ? (
              <div className="alert alert-error rounded-2xl">
                <span>{error}</span>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-base-200 rounded-2xl bg-white shadow-sm">
                <div className="w-16 h-16 bg-base-200/40 rounded-full flex items-center justify-center mb-4">
                  <PackageIcon className="w-7 h-7 text-base-content/20" />
                </div>
                <h3 className="text-base font-semibold text-base-content/70 mb-1.5">No orders found</h3>
                <p className="text-sm text-base-content/45 max-w-xs mb-5">
                  {activeTab === 'ALL'
                    ? "You haven't placed any orders yet."
                    : `You have no ${activeTab.toLowerCase()} orders.`}
                </p>
                {activeTab === 'ALL' && (
                  <Link href={ROUTES.PRODUCTS} className="btn btn-primary rounded-full px-8 text-white">
                    Start Shopping
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredOrders.map(order => (
                  <div key={order.id} className="bg-white border border-base-200/70 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 hover:shadow-md transition-shadow">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-lg">{order.orderNumber}</span>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <div className="text-sm text-base-content/60 flex flex-wrap gap-x-4 gap-y-1">
                        <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                        <span>{order.totalItems} items</span>
                        <span className="font-medium text-base-content/80">${order.totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                    
                    <div className="w-full sm:w-auto shrink-0 flex gap-3">
                      <Link 
                        href={`${ROUTES.ORDERS}/${order.id}`}
                        className="btn btn-outline btn-sm rounded-lg w-full sm:w-auto hover:bg-[var(--spring-olive)] hover:text-white hover:border-[var(--spring-olive)]"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
