'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CustomerPortalSidebar } from '@/components/layout/CustomerPortalSidebar';
import { paymentService } from '@/services/paymentService';
import { PaymentResponse, PaymentMethod } from '@/types/payment';
import { UserRole } from '@/types/auth';
import { ROUTES } from '@/constants/routes';
import { Spinner } from '@/components/ui/Spinner';
import { PaymentStatusBadge } from '@/components/customer/payments/PaymentStatusBadge';
import { CreditCardIcon, ChevronRight } from 'lucide-react';

export default function PaymentsPage() {
  const [payments, setPayments] = useState<PaymentResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPayments = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const res = await paymentService.getMyPayments();
        if (res.success && res.data) {
          const data = res.data as { content?: PaymentResponse[] } | PaymentResponse[];
          if ('content' in data && data.content) {
            setPayments(data.content);
          } else if (Array.isArray(data)) {
            setPayments(data);
          } else {
            setPayments([]);
          }
        } else {
          setError(res.message || 'Failed to load payments');
        }
      } catch (err) {
        const error = err as { response?: { data?: { message?: string } } };
        setError(error?.response?.data?.message || 'An error occurred while loading your payments.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchPayments();
  }, []);

  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <div className="min-h-screen flex flex-col bg-[#fafbf9]">
        <Navbar />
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
                    My Payments
                  </h1>
                </div>
            
            {isLoading ? (
              <div className="flex justify-center py-20">
                <Spinner size="lg" />
              </div>
            ) : error ? (
              <div className="alert alert-error">
                <span>{error}</span>
              </div>
            ) : payments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center border border-base-200 rounded-xl bg-base-50/50">
                <div className="w-20 h-20 bg-base-200 rounded-full flex items-center justify-center mb-6">
                  <CreditCardIcon className="w-10 h-10 text-base-content/30" />
                </div>
                <h2 className="text-2xl font-medium mb-2">No payment history</h2>
                <p className="text-base-content/60 mb-8 max-w-md">
                  You haven&apos;t made any payments yet. Payments will appear here once you place an order.
                </p>
                <Link href={ROUTES.PRODUCTS} className="btn btn-primary rounded-full px-8">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto bg-base-100 border border-base-200 rounded-xl shadow-sm">
                <table className="table w-full">
                  <thead>
                    <tr className="bg-base-200/50">
                      <th>Date</th>
                      <th>Method</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map(payment => (
                      <tr key={payment.id} className="hover:bg-base-50">
                        <td>
                          <div className="font-medium">
                            {new Date(payment.createdAt).toLocaleDateString()}
                          </div>
                          <div className="text-xs text-base-content/60">
                            {new Date(payment.createdAt).toLocaleTimeString()}
                          </div>
                        </td>
                        <td>
                          {payment.paymentMethod === PaymentMethod.CASH_ON_DELIVERY ? 'Cash on Delivery' : 'Bank Transfer'}
                        </td>
                        <td className="font-medium">
                          ${payment.amount.toFixed(2)}
                        </td>
                        <td>
                          <PaymentStatusBadge status={payment.status} />
                        </td>
                        <td>
                          <Link 
                            href={`${ROUTES.ORDERS}/${payment.orderId}`}
                            className="btn btn-ghost btn-sm text-primary"
                          >
                            View Order
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </ProtectedRoute>
  );
}
