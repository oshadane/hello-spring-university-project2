'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { orderService } from '@/services/orderService';
import { paymentService } from '@/services/paymentService';
import { OrderResponse, OrderStatus } from '@/types/order';
import { PaymentResponse, PaymentMethod, PaymentStatus } from '@/types/payment';
import { UserRole } from '@/types/auth';
import { ROUTES } from '@/constants/routes';
import { Spinner } from '@/components/ui/Spinner';
import { OrderStatusBadge } from '@/components/customer/orders/OrderStatusBadge';
import { PaymentStatusBadge } from '@/components/customer/payments/PaymentStatusBadge';
import { BankTransferForm } from '@/components/customer/checkout/BankTransferForm';
import { ArrowLeftIcon } from 'lucide-react';

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.orderId as string;

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [payment, setPayment] = useState<PaymentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const orderRes = await orderService.getMyOrder(orderId);
        if (orderRes.success && orderRes.data) {
          setOrder(orderRes.data);
        } else {
          setError(orderRes.message || 'Order not found');
          return;
        }

        // Fetch payment details
        const paymentRes = await paymentService.getMyPayments();
        if (paymentRes.success && paymentRes.data) {
          const payments = (paymentRes.data as { content?: PaymentResponse[] } | PaymentResponse[]);
          const paymentList = ('content' in payments && payments.content) ? payments.content : payments as PaymentResponse[];
          const matchingPayment = paymentList.find((p: PaymentResponse) => p.orderId === orderId);
          if (matchingPayment) {
            setPayment(matchingPayment);
          }
        }
      } catch (err) {
        const error = err as { response?: { data?: { message?: string } } };
        setError(error?.response?.data?.message || 'An error occurred while loading order details.');
      } finally {
        setIsLoading(false);
      }
    };

    if (orderId) {
      fetchDetails();
    }
  }, [orderId]);

  const confirmCancelOrder = () => {
    setActionError(null);
    setIsCancelModalOpen(true);
  };

  const handleCancelOrder = async () => {
    setIsCancelModalOpen(false);
    setIsCancelling(true);
    setActionError(null);
    try {
      const res = await orderService.cancelMyOrder(orderId);
      if (res.success && res.data) {
        setOrder(res.data);
        // Refresh payment too since its status might have changed
        const paymentRes = await paymentService.getMyPayments();
        if (paymentRes.success && paymentRes.data) {
          const payments = (paymentRes.data as { content?: PaymentResponse[] } | PaymentResponse[]);
          const paymentList = ('content' in payments && payments.content) ? payments.content : payments as PaymentResponse[];
          const matchingPayment = paymentList.find((p: PaymentResponse) => p.orderId === orderId);
          if (matchingPayment) {
            setPayment(matchingPayment);
          }
        }
      } else {
        setActionError(res.message || 'Failed to cancel order');
      }
    } catch (err) {
      const error = err as { response?: { data?: { message?: string } } };
      setActionError(error?.response?.data?.message || 'An error occurred while cancelling the order.');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleBankTransferSubmit = async (reference: string, slipUrl: string) => {
    if (!payment) return;
    try {
      const res = await paymentService.submitBankTransfer(payment.id, {
        bankTransferReference: reference,
        bankSlipImageUrl: slipUrl
      });
      if (res.success && res.data) {
        setPayment(res.data);
      } else {
        throw new Error(res.message || 'Failed to submit bank transfer');
      }
    } catch (err) {
      throw err; // Let the form component catch and display it
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['CUSTOMER']}>
        <PublicLayout>
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <Spinner size="lg" />
          </div>
        </PublicLayout>
      </ProtectedRoute>
    );
  }

  if (error || !order) {
    return (
      <ProtectedRoute allowedRoles={['CUSTOMER']}>
        <PublicLayout>
          <div className="container mx-auto px-4 py-20 flex flex-col items-center text-center">
            <h2 className="text-2xl font-bold mb-4">Oops!</h2>
            <p className="text-base-content/70 mb-8">{error || 'Order not found'}</p>
            <Link href={ROUTES.ORDERS} className="btn btn-primary">
              Back to Orders
            </Link>
          </div>
        </PublicLayout>
      </ProtectedRoute>
    );
  }

  const canCancel = order.status === OrderStatus.PENDING_PAYMENT || order.status === OrderStatus.PENDING_BANK_TRANSFER;
  const needsBankTransferDetails = payment?.paymentMethod === PaymentMethod.BANK_TRANSFER && 
    (payment.status === PaymentStatus.AWAITING_BANK_TRANSFER || payment.status === PaymentStatus.REJECTED);

  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <PublicLayout>
        <div className="bg-base-100 min-h-[60vh] py-10">
          <div className="container mx-auto px-4 lg:px-8 max-w-5xl">
            <Link href={ROUTES.ORDERS} className="inline-flex items-center gap-2 text-sm text-base-content/70 hover:text-primary mb-6 transition-colors">
              <ArrowLeftIcon className="w-4 h-4" /> Back to Orders
            </Link>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
              <div>
                <h1 className="text-3xl font-playfair font-medium mb-2">Order #{order.orderNumber}</h1>
                <p className="text-sm text-base-content/60">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <OrderStatusBadge status={order.status} className="badge-lg" />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 flex flex-col gap-8">
                
                {/* Items */}
                <div className="bg-base-100 border border-base-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="p-6 border-b border-base-200">
                    <h2 className="text-lg font-medium">Order Items</h2>
                  </div>
                  <div className="flex flex-col">
                    {order.items.map(item => (
                      <div key={item.id} className="p-6 flex justify-between items-start gap-4 border-b border-base-200 last:border-0">
                        <div className="flex gap-4">
                          <div className="w-20 h-20 bg-base-200 rounded overflow-hidden shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img 
                              src={item.imageUrl || '/assets/placeholder.png'} 
                              alt={item.productName}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex flex-col justify-center">
                            <span className="font-medium text-base-content line-clamp-1">{item.productName}</span>
                            <span className="text-sm text-base-content/60 mt-1">{item.color} / {item.size}</span>
                            <span className="text-sm text-base-content/60">SKU: {item.sku}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className="font-medium">${item.unitPrice.toFixed(2)}</span>
                          <span className="text-sm text-base-content/60">Qty: {item.quantity}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bank Transfer Submission Area */}
                {needsBankTransferDetails && (
                  <div className="border border-primary/20 rounded-xl overflow-hidden">
                    <div className="bg-primary/5 p-4 border-b border-primary/20">
                      <h2 className="text-lg font-medium text-primary">Bank Transfer Required</h2>
                    </div>
                    <div className="p-6">
                      {payment?.status === PaymentStatus.REJECTED && (
                        <div className="alert alert-error mb-6 rounded-lg text-sm">
                          <div>
                            <span className="font-semibold block mb-1">Previous submission rejected</span>
                            <span>{payment.rejectionReason || 'Please double check your details and try again.'}</span>
                          </div>
                        </div>
                      )}
                      <BankTransferForm onSubmit={handleBankTransferSubmit} />
                    </div>
                  </div>
                )}

              </div>

              <div className="flex flex-col gap-6">
                
                {/* Summary */}
                <div className="bg-base-100 border border-base-200 rounded-xl p-6 shadow-sm">
                  <h2 className="text-lg font-medium mb-4">Summary</h2>
                  <div className="flex flex-col gap-2 text-sm">
                    <div className="flex justify-between text-base-content/70">
                      <span>Subtotal</span>
                      <span>${order.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-base-content/70">
                      <span>Shipping</span>
                      <span>Free</span>
                    </div>
                    <div className="flex justify-between font-medium text-lg mt-3 pt-3 border-t border-base-200">
                      <span>Total Amount</span>
                      <span>${order.totalAmount.toFixed(2)}</span>
                    </div>
                  </div>

                  {actionError && (
                    <div className="mt-4 alert alert-error rounded-lg text-sm p-3">
                      {actionError}
                    </div>
                  )}

                  {canCancel && (
                    <div className="mt-6 pt-6 border-t border-base-200">
                      <button 
                        onClick={confirmCancelOrder}
                        disabled={isCancelling}
                        className="btn btn-outline btn-error w-full"
                      >
                        {isCancelling ? <Spinner size="sm" /> : 'Cancel Order'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Payment Info */}
                {payment && (
                  <div className="bg-base-100 border border-base-200 rounded-xl p-6 shadow-sm flex flex-col gap-4">
                    <h2 className="text-lg font-medium">Payment Details</h2>
                    
                    <div>
                      <span className="text-xs text-base-content/60 uppercase tracking-wider block mb-1">Method</span>
                      <span className="font-medium">
                        {payment.paymentMethod === PaymentMethod.CASH_ON_DELIVERY ? 'Cash on Delivery' : 'Bank Transfer'}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs text-base-content/60 uppercase tracking-wider block mb-1">Status</span>
                      <PaymentStatusBadge status={payment.status} />
                    </div>

                    {payment.bankTransferReference && (
                      <div>
                        <span className="text-xs text-base-content/60 uppercase tracking-wider block mb-1">Reference No.</span>
                        <span className="font-mono text-sm">{payment.bankTransferReference}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Customer Note */}
                {order.customerNote && (
                  <div className="bg-base-100 border border-base-200 rounded-xl p-6 shadow-sm">
                    <h2 className="text-lg font-medium mb-2">Order Note</h2>
                    <p className="text-sm text-base-content/70 whitespace-pre-wrap">{order.customerNote}</p>
                  </div>
                )}

              </div>
            </div>

          </div>
        </div>

        {/* Cancel Confirmation Modal */}
        {isCancelModalOpen && (
          <div className="modal modal-open">
            <div className="modal-box relative">
              <button 
                className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
                onClick={() => setIsCancelModalOpen(false)}
              >
                ✕
              </button>
              <h3 className="font-bold text-lg">Cancel Order</h3>
              <p className="py-4 text-base-content/80">Are you sure you want to cancel this order? This action cannot be undone.</p>
              <div className="modal-action">
                <button className="btn" onClick={() => setIsCancelModalOpen(false)}>No, Keep Order</button>
                <button className="btn btn-error" onClick={handleCancelOrder}>Yes, Cancel Order</button>
              </div>
            </div>
            <div className="modal-backdrop bg-base-300/40" onClick={() => setIsCancelModalOpen(false)}></div>
          </div>
        )}
      </PublicLayout>
    </ProtectedRoute>
  );
}
