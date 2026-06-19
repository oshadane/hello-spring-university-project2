'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  Package,
  History,
  ShoppingBag,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CustomerPortalSidebar } from '@/components/layout/CustomerPortalSidebar';
import { useAuth } from '@/hooks/useAuth';
import { appointmentService } from '@/services/appointmentService';
import { orderService } from '@/services/orderService';
import { Appointment } from '@/types/appointment';
import { OrderResponse } from '@/types/order';
import { OrderStatusBadge } from '@/components/customer/orders/OrderStatusBadge';
import { PaginatedResponse } from '@/types/api';
import { ROUTES } from '@/constants/routes';

// ────────────────────────────────────────────────────────
// Format helpers
// ────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function formatTime(timeStr: string): string {
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
}

function normalizeAppointments(
  data: PaginatedResponse<Appointment> | Appointment[]
): Appointment[] {
  return Array.isArray(data) ? data : data.content;
}

// ────────────────────────────────────────────────────────
// Main Page Component
// ────────────────────────────────────────────────────────

export default function CustomerPortalPage() {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <div className="min-h-screen flex flex-col bg-[#fafbf9]">
        <Navbar />
        <CustomerPortalContent />
        <Footer />
      </div>
    </ProtectedRoute>
  );
}

function CustomerPortalContent() {
  const { user } = useAuth();

  // ── Data state ──
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // ── Fetch appointments ──
  useEffect(() => {
    const fetchAppointments = async () => {
      setAppointmentsLoading(true);
      try {
        const res = await appointmentService.getMyAppointments(0, 20);
        if (res.success && res.data) {
          setAppointments(normalizeAppointments(res.data));
        }
      } catch {
        // fail silently for dashboard
      } finally {
        setAppointmentsLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  // ── Fetch orders ──
  useEffect(() => {
    const fetchOrders = async () => {
      setOrdersLoading(true);
      try {
        const res = await orderService.getMyOrders(); // Backend doesn't support pagination properly yet or supports but page=0,size=3
        if (res.success && res.data) {
          const data = res.data as { content?: OrderResponse[] } | OrderResponse[];
          let ordersList: OrderResponse[] = [];
          if ('content' in data && data.content) {
            ordersList = data.content;
          } else if (Array.isArray(data)) {
            ordersList = data;
          }
          // Only keep the most recent 3
          ordersList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          setOrders(ordersList.slice(0, 3));
        }
      } catch {
        // fail silently for dashboard
      } finally {
        setOrdersLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const upcomingAppointments = appointments.filter((a) => a.status === 'PENDING' || a.status === 'CONFIRMED');
  const pastAppointments = appointments.filter((a) => a.status !== 'PENDING' && a.status !== 'CONFIRMED');
  const firstName = user?.fullName?.split(' ')[0] || 'there';

  return (
    <main className="flex-grow">
      <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

          <CustomerPortalSidebar />

          {/* ────── Main Content ────── */}
          <div className="flex-grow min-w-0">
            {/* Welcome header */}
            <div className="mb-8 lg:mb-10">
              <h1 className="text-3xl lg:text-4xl font-[family-name:var(--font-playfair)] font-bold text-base-content tracking-tight">
                Welcome back, {firstName}
              </h1>
              <p className="mt-2 text-base-content/55 text-[15px]">
                Your customer dashboard summary.
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 mb-10">
              {/* ═══ RECENT ORDERS SECTION ═══ */}
              <section className="bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm flex flex-col">
                <div className="px-6 py-5 border-b border-base-200/50 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[var(--spring-olive)]">
                    <Package className="h-5 w-5" />
                    <h2 className="text-lg font-bold text-base-content tracking-tight">
                      Recent Orders
                    </h2>
                  </div>
                  <Link
                    href={ROUTES.ORDERS}
                    className="text-[13px] font-semibold text-base-content/50 hover:text-[var(--spring-olive)] transition-colors flex items-center gap-1"
                  >
                    View All
                  </Link>
                </div>
                <div className="p-0 flex-grow">
                  {ordersLoading ? (
                    <div className="p-6 flex justify-center"><span className="loading loading-spinner text-[var(--spring-olive)]"></span></div>
                  ) : orders.length === 0 ? (
                    <div className="p-8 flex flex-col items-center justify-center text-center h-full">
                      <ShoppingBag className="h-8 w-8 text-base-content/20 mb-3" />
                      <p className="text-sm font-medium text-base-content/60">No recent orders</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="table w-full text-sm">
                        <thead className="bg-base-50/50 text-base-content/50">
                          <tr>
                            <th className="font-medium px-6">Order</th>
                            <th className="font-medium">Date</th>
                            <th className="font-medium">Status</th>
                            <th className="font-medium text-right px-6">Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {orders.map((order) => (
                            <tr key={order.id} className="hover:bg-base-50/50 transition-colors border-t border-base-100">
                              <td className="px-6 py-4">
                                <Link href={`${ROUTES.ORDERS}/${order.id}`} className="font-semibold text-base-content hover:text-[var(--spring-olive)]">
                                  {order.orderNumber}
                                </Link>
                              </td>
                              <td className="text-base-content/70">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </td>
                              <td>
                                <OrderStatusBadge status={order.status} />
                              </td>
                              <td className="text-right px-6 font-medium">
                                ${order.totalAmount.toFixed(2)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </section>

              {/* ═══ UPCOMING APPOINTMENTS ═══ */}
              <section className="bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm flex flex-col">
                <div className="px-6 py-5 border-b border-base-200/50 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[var(--spring-olive)]">
                    <Calendar className="h-5 w-5" />
                    <h2 className="text-lg font-bold text-base-content tracking-tight">
                      Upcoming Visits
                    </h2>
                  </div>
                  <Link
                    href={ROUTES.APPOINTMENTS}
                    className="text-[13px] font-semibold text-base-content/50 hover:text-[var(--spring-olive)] transition-colors flex items-center gap-1"
                  >
                    View All
                  </Link>
                </div>
                <div className="flex-grow flex flex-col">
                  {appointmentsLoading ? (
                    <div className="p-6 flex justify-center"><span className="loading loading-spinner text-[var(--spring-olive)]"></span></div>
                  ) : upcomingAppointments.length === 0 ? (
                    <div className="p-8 flex flex-col items-center justify-center text-center h-full">
                      <Calendar className="h-8 w-8 text-base-content/20 mb-3" />
                      <p className="text-sm font-medium text-base-content/60">No upcoming visits</p>
                      <Link href={ROUTES.APPOINTMENT_BOOK} className="mt-4 text-xs font-bold text-[var(--spring-olive)] hover:underline">
                        Book an appointment
                      </Link>
                    </div>
                  ) : (
                    <div className="divide-y divide-base-200/50">
                      {upcomingAppointments.map((apt) => (
                        <div key={apt.id} className="p-6 flex items-start gap-4">
                          <div className="shrink-0 w-12 h-12 rounded-xl bg-[var(--spring-green)]/10 flex flex-col items-center justify-center text-[var(--spring-olive)]">
                            <span className="text-[10px] font-bold uppercase">{new Date(apt.appointmentDate).toLocaleDateString('en-US', { month: 'short' })}</span>
                            <span className="text-sm font-bold">{new Date(apt.appointmentDate).getDate()}</span>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-base-content mb-1">
                              {formatTime(apt.startTime)} – {formatTime(apt.endTime)}
                            </p>
                            <p className="text-xs text-base-content/60 flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              In Store
                            </p>
                            {apt.status === 'CONFIRMED' && (
                              <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-600">
                                CONFIRMED
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* ═══ PAST APPOINTMENTS TABLE ═══ */}
            <section className="bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm">
              <div className="px-6 py-5 border-b border-base-200/50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[var(--spring-olive)]">
                  <History className="h-5 w-5" />
                  <h2 className="text-lg font-bold text-base-content tracking-tight">
                    Past Appointments
                  </h2>
                </div>
              </div>
              <div className="p-0">
                {appointmentsLoading ? (
                  <div className="p-6 flex justify-center"><span className="loading loading-spinner text-[var(--spring-olive)]"></span></div>
                ) : pastAppointments.length === 0 ? (
                  <div className="p-8 flex flex-col items-center justify-center text-center">
                    <History className="h-8 w-8 text-base-content/20 mb-3" />
                    <p className="text-sm font-medium text-base-content/60">No past appointments</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="table w-full text-sm">
                      <thead className="bg-base-50/50 text-base-content/50">
                        <tr>
                          <th className="font-medium px-6">Date</th>
                          <th className="font-medium">Time</th>
                          <th className="font-medium">Status</th>
                          <th className="font-medium px-6">Notes</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pastAppointments.map((apt) => (
                          <tr key={apt.id} className="hover:bg-base-50/50 transition-colors border-t border-base-100">
                            <td className="px-6 py-4 font-medium text-base-content/80">
                              {formatDate(apt.appointmentDate)}
                            </td>
                            <td className="text-base-content/70">
                              {formatTime(apt.startTime)}
                            </td>
                            <td>
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                apt.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-600' :
                                apt.status === 'NO_SHOW' ? 'bg-red-50 text-red-500' :
                                'bg-gray-100 text-gray-500'
                              }`}>
                                {apt.status.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="px-6 text-base-content/50 text-xs italic max-w-[200px] truncate">
                              {apt.notes || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>

          </div>
        </div>
      </div>
    </main>
  );
}
