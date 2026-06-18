'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bell,
  Bot,
  CalendarCheck,
  Clock3,
  Image,
  LayoutDashboard,
  MessageSquare,
  Package,
  PackageCheck,
  RefreshCw,
  Store,
  Truck,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { dashboardService } from '@/services/dashboardService';
import { ROUTES } from '@/constants/routes';
import { DashboardSummary, RecentActivity } from '@/types/dashboard';

const numberFormatter = new Intl.NumberFormat('en-US');

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER']}>
      <AdminLayout>
        <DashboardContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}

function DashboardContent() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSummary = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const data = await dashboardService.getDashboardSummary();
      setSummary(data);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to load dashboard summary.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadSummary();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadSummary]);

  const operations = useMemo(() => {
    if (!summary) {
      return [];
    }

    return [
      { label: 'Active products', value: summary.productStats.activeProducts },
      { label: 'Active variants', value: summary.productStats.activeVariants },
      { label: 'Upcoming appointments', value: summary.appointmentStats.upcomingAppointments },
      { label: 'Stock moves today', value: summary.inventoryStats.stockMovementCountToday },
      { label: 'AI conversations', value: summary.aiStats.totalChatConversations },
    ];
  }, [summary]);

  if (isLoading) {
    return <LoadingState message="Loading dashboard summary..." />;
  }

  if (error || !summary) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <ErrorMessage title="Dashboard unavailable" message={error || 'The dashboard summary could not be loaded.'} />
        <button
          type="button"
          onClick={() => void loadSummary()}
          className="btn border-0 bg-[var(--spring-olive)] text-white hover:bg-[var(--spring-green-dark)]"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const productActiveRate = percentage(summary.productStats.activeProducts, summary.productStats.totalProducts);
  const variantActiveRate = percentage(summary.productStats.activeVariants, summary.productStats.totalVariants);
  const notificationSuccessRate = percentage(
    summary.notificationStats.sentNotifications,
    summary.notificationStats.totalNotifications
  );
  const imageSearchSuccessRate = percentage(
    summary.aiStats.successfulImageSearchCount,
    summary.aiStats.imageSearchCount
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#e5ebdd] text-[var(--spring-olive)]">
              <LayoutDashboard className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-3xl font-bold tracking-normal text-[#20251f] md:text-4xl">
                Dashboard Overview
              </h1>
              <p className="mt-1 text-sm text-[#6b7367]">
                Welcome back. Here is what is happening with Hello Spring today.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-11 items-center gap-2 rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-semibold text-[#596052] shadow-sm">
            <Clock3 className="h-4 w-4 text-[var(--spring-olive)]" />
            {formatDateTime(summary.generatedAt)}
          </div>
          <button
            type="button"
            onClick={() => void loadSummary(true)}
            disabled={isRefreshing}
            className="btn h-11 min-h-11 rounded-lg border-0 bg-[var(--spring-olive)] px-5 text-sm font-bold text-white hover:bg-[var(--spring-green-dark)] disabled:bg-[#8d9782]"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Active Products"
          value={summary.productStats.activeProducts}
          detail={`${formatNumber(summary.productStats.totalProducts)} total products`}
          icon={PackageCheck}
          tone="green"
        />
        <MetricCard
          label="Available Stock"
          value={summary.inventoryStats.totalAvailableQuantity}
          detail={`${formatNumber(summary.inventoryStats.stockMovementCountToday)} movements today`}
          icon={Package}
          tone="blue"
        />
        <MetricCard
          label="Upcoming Appointments"
          value={summary.appointmentStats.upcomingAppointments}
          detail={`${formatNumber(summary.appointmentStats.todayAppointments)} scheduled today`}
          icon={CalendarCheck}
          tone="amber"
        />
        <MetricCard
          label="Low Stock Alerts"
          value={summary.inventoryStats.lowStockVariantCount}
          detail={`${formatNumber(summary.inventoryStats.outOfStockVariantCount)} variants out of stock`}
          icon={AlertTriangle}
          tone="red"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,0.8fr)]">
        <section className="rounded-lg border border-[#d9ddd1] bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#2f352d]">Operations Analytics</h2>
              <p className="text-sm text-[#7b8275]">Current counts from the latest dashboard summary.</p>
            </div>
            <span className="rounded-full bg-[#edf2e8] px-3 py-1 text-xs font-bold text-[var(--spring-olive)]">
              Live
            </span>
          </div>

          <div className="flex h-72 items-end gap-4 border-b border-l border-[#dfe3d8] px-2 pb-6">
            {operations.map((item) => (
              <div key={item.label} className="flex min-w-0 flex-1 flex-col items-center gap-3">
                <div className="relative flex h-52 w-full items-end justify-center rounded-lg bg-[#f6f7f3]">
                  <div
                    className="w-full max-w-12 rounded-t-lg bg-[var(--spring-olive)] transition-all"
                    style={{ height: `${barHeight(item.value, operations)}%` }}
                    title={`${item.label}: ${formatNumber(item.value)}`}
                  />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold text-[#2f352d]">{formatNumber(item.value)}</p>
                  <p className="line-clamp-2 text-xs font-medium text-[#7b8275]">{item.label}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-[#d9ddd1] bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#2f352d]">Shop Status</h2>
              <p className="text-sm text-[#7b8275]">
                {summary.shopStatus.message || 'No status message configured.'}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                summary.shopStatus.open
                  ? 'bg-[#e4f2dd] text-[#3d6c34]'
                  : 'bg-[#f7e4df] text-[#9b4035]'
              }`}
            >
              {summary.shopStatus.open ? 'Open' : 'Closed'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <CompactStat label="Open Time" value={summary.shopStatus.openTime || '--'} />
            <CompactStat label="Close Time" value={summary.shopStatus.closeTime || '--'} />
            <CompactStat label="Timezone" value={summary.shopStatus.timezone || '--'} />
            <CompactStat label="Slots Today" value={summary.appointmentStats.availableSlotsToday} />
          </div>

          <div className="mt-5 space-y-4">
            <ProgressStat label="Active product rate" value={productActiveRate} />
            <ProgressStat label="Active variant rate" value={variantActiveRate} />
            <ProgressStat label="Notification success" value={notificationSuccessRate} />
            <ProgressStat label="Image search success" value={imageSearchSuccessRate} />
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="rounded-lg border border-[#d9ddd1] bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#2f352d]">Recent Activity</h2>
            <span className="text-xs font-bold text-[#7b8275]">{summary.recentActivities.length} latest</span>
          </div>

          {summary.recentActivities.length > 0 ? (
            <div className="space-y-4">
              {summary.recentActivities.map((activity) => (
                <ActivityItem key={`${activity.type}-${activity.title}-${activity.createdAt}`} activity={activity} />
              ))}
            </div>
          ) : (
            <EmptyPanel message="No recent activity has been recorded yet." />
          )}
        </section>

        <section className="rounded-lg border border-[#d9ddd1] bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#2f352d]">Low Stock Variants</h2>
            <Link
              href={ROUTES.STOCK_PRODUCTS}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#edf2e8] px-3 text-xs font-bold text-[var(--spring-olive)] transition hover:bg-[#e1ead8]"
            >
              <Truck className="h-4 w-4" />
              Inventory
            </Link>
          </div>

          {summary.lowStockVariants.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-[#e1e4dc] text-xs uppercase text-[#7b8275]">
                    <th className="pb-3 font-bold">Product</th>
                    <th className="pb-3 font-bold">SKU</th>
                    <th className="pb-3 font-bold">Variant</th>
                    <th className="pb-3 text-right font-bold">Available</th>
                    <th className="pb-3 text-right font-bold">Damaged</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#edf0e8]">
                  {summary.lowStockVariants.map((variant) => (
                    <tr key={variant.variantId}>
                      <td className="py-3 font-semibold text-[#2f352d]">{variant.productName}</td>
                      <td className="py-3 text-[#596052]">{variant.sku}</td>
                      <td className="py-3 text-[#596052]">
                        {[variant.size, variant.color].filter(Boolean).join(' / ') || '--'}
                      </td>
                      <td className="py-3 text-right font-bold text-[#9b4035]">
                        {formatNumber(variant.availableQuantity)}
                      </td>
                      <td className="py-3 text-right text-[#596052]">{formatNumber(variant.damagedQuantity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyPanel message="No low-stock variants need attention right now." />
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <DetailCard
          title="Appointments"
          icon={CalendarCheck}
          items={[
            ['Booked', summary.appointmentStats.bookedAppointments],
            ['Completed', summary.appointmentStats.completedAppointments],
            ['Cancelled', summary.appointmentStats.cancelledAppointments],
            ['No show', summary.appointmentStats.noShowAppointments],
          ]}
        />
        <DetailCard
          title="Notifications"
          icon={Bell}
          items={[
            ['Pending', summary.notificationStats.pendingNotifications],
            ['Sent', summary.notificationStats.sentNotifications],
            ['Failed', summary.notificationStats.failedNotifications],
            ['Failed today', summary.notificationStats.failedNotificationsToday],
          ]}
        />
        <DetailCard
          title="AI Activity"
          icon={Bot}
          items={[
            ['Chat conversations', summary.aiStats.totalChatConversations],
            ['Chat messages', summary.aiStats.totalChatMessages],
            ['Image searches', summary.aiStats.imageSearchCount],
            ['Failed searches', summary.aiStats.failedImageSearchCount],
          ]}
        />
      </div>
    </div>
  );
}

interface MetricCardProps {
  label: string;
  value: number;
  detail: string;
  icon: typeof Package;
  tone: 'green' | 'blue' | 'amber' | 'red';
}

function MetricCard({ label, value, detail, icon: Icon, tone }: MetricCardProps) {
  const toneClasses = {
    green: 'bg-[#edf2e8] text-[var(--spring-olive)]',
    blue: 'bg-[#e8f0f3] text-[#406579]',
    amber: 'bg-[#f6eedf] text-[#8a6335]',
    red: 'bg-[#f7e4df] text-[#9b4035]',
  };

  return (
    <section className="rounded-lg border border-[#d9ddd1] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="mb-4 flex items-center justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${toneClasses[tone]}`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <p className="text-sm font-bold text-[#6b7367]">{label}</p>
      <p className="mt-1 text-3xl font-bold text-[#20251f]">{formatNumber(value)}</p>
      <p className="mt-2 text-sm text-[#7b8275]">{detail}</p>
    </section>
  );
}

interface CompactStatProps {
  label: string;
  value: string | number;
}

function CompactStat({ label, value }: CompactStatProps) {
  return (
    <div className="rounded-lg bg-[#f6f7f3] p-4">
      <p className="text-xs font-bold uppercase text-[#7b8275]">{label}</p>
      <p className="mt-2 text-lg font-bold text-[#2f352d]">
        {typeof value === 'number' ? formatNumber(value) : value}
      </p>
    </div>
  );
}

interface ProgressStatProps {
  label: string;
  value: number;
}

function ProgressStat({ label, value }: ProgressStatProps) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-semibold text-[#596052]">{label}</span>
        <span className="font-bold text-[#2f352d]">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-[#edf0e8]">
        <div
          className="h-2 rounded-full bg-[var(--spring-olive)]"
          style={{ width: `${Math.max(0, Math.min(value, 100))}%` }}
        />
      </div>
    </div>
  );
}

interface ActivityItemProps {
  activity: RecentActivity;
}

function ActivityItem({ activity }: ActivityItemProps) {
  const { icon: Icon, classes } = getActivityMeta(activity.type);

  return (
    <div className="flex gap-3">
      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${classes}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0">
        <p className="font-semibold text-[#2f352d]">{activity.title}</p>
        <p className="line-clamp-2 text-sm text-[#6b7367]">{activity.description}</p>
        <p className="mt-1 text-xs font-medium text-[#9aa093]">{formatDateTime(activity.createdAt)}</p>
      </div>
    </div>
  );
}

interface DetailCardProps {
  title: string;
  icon: typeof Package;
  items: Array<[string, number]>;
}

function DetailCard({ title, icon: Icon, items }: DetailCardProps) {
  return (
    <section className="rounded-lg border border-[#d9ddd1] bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#edf2e8] text-[var(--spring-olive)]">
          <Icon className="h-5 w-5" />
        </span>
        <h2 className="text-lg font-bold text-[#2f352d]">{title}</h2>
      </div>
      <div className="space-y-3">
        {items.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between rounded-lg bg-[#f6f7f3] px-4 py-3">
            <span className="text-sm font-semibold text-[#596052]">{label}</span>
            <span className="text-sm font-bold text-[#20251f]">{formatNumber(value)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function EmptyPanel({ message }: { message: string }) {
  return (
    <div className="flex min-h-40 items-center justify-center rounded-lg border border-dashed border-[#d9ddd1] bg-[#fafaf7] p-6 text-center text-sm font-medium text-[#7b8275]">
      {message}
    </div>
  );
}

function getActivityMeta(type: string) {
  switch (type) {
    case 'APPOINTMENT':
      return { icon: CalendarCheck, classes: 'bg-[#f6eedf] text-[#8a6335]' };
    case 'NOTIFICATION':
      return { icon: Bell, classes: 'bg-[#e8f0f3] text-[#406579]' };
    case 'CHATBOT':
      return { icon: MessageSquare, classes: 'bg-[#edf2e8] text-[var(--spring-olive)]' };
    case 'IMAGE_SEARCH':
      return { icon: Image, classes: 'bg-[#f1e9f3] text-[#6b5275]' };
    case 'INVENTORY':
      return { icon: Truck, classes: 'bg-[#e9efe5] text-[#4d6743]' };
    default:
      return { icon: Store, classes: 'bg-[#edf0e8] text-[#596052]' };
  }
}

function barHeight(value: number, operations: Array<{ value: number }>): number {
  const max = Math.max(...operations.map((item) => item.value), 1);
  return Math.max(10, Math.round((value / max) * 100));
}

function percentage(value: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  return Math.round((value / total) * 100);
}

function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
