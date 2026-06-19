import React from 'react';
import { Filter, RefreshCw } from 'lucide-react';
import {
  NOTIFICATION_TYPES,
  NotificationStatusFilter,
  NotificationType,
  NotificationTypeFilter,
} from '@/types/notification';
import { formatNotificationType } from './notificationDisplay';

interface NotificationFiltersProps {
  status: NotificationStatusFilter;
  type: NotificationTypeFilter;
  isRefreshing: boolean;
  onStatusChange: (status: NotificationStatusFilter) => void;
  onTypeChange: (type: NotificationTypeFilter) => void;
  onRefresh: () => void;
}

export function NotificationFilters({
  status,
  type,
  isRefreshing,
  onStatusChange,
  onTypeChange,
  onRefresh,
}: NotificationFiltersProps) {
  return (
    <section className="rounded-xl border border-[#d9ddd1] bg-white shadow-sm">
      <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 text-sm font-bold text-[#596052]">
          <Filter className="h-4 w-4 text-[var(--spring-olive)]" />
          Filters
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:flex lg:items-center">
          <label className="relative w-full sm:w-56">
            <span className="sr-only">Filter by notification status</span>
            <select
              className="h-11 w-full appearance-none rounded-lg border border-[#e1e4dc] bg-[#f6f7f3] px-4 text-sm font-bold text-[#596052] outline-none transition focus:border-[var(--spring-green)] focus:bg-white focus:ring-4 focus:ring-[var(--spring-green)]/15"
              value={status}
              onChange={(event) => onStatusChange(event.target.value as NotificationStatusFilter)}
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Scheduled</option>
              <option value="SENT">Sent</option>
              <option value="FAILED">Failed</option>
              <option value="SKIPPED">Skipped</option>
            </select>
          </label>

          <label className="relative w-full sm:w-72">
            <span className="sr-only">Filter by notification type</span>
            <select
              className="h-11 w-full appearance-none rounded-lg border border-[#e1e4dc] bg-[#f6f7f3] px-4 text-sm font-bold text-[#596052] outline-none transition focus:border-[var(--spring-green)] focus:bg-white focus:ring-4 focus:ring-[var(--spring-green)]/15"
              value={type}
              onChange={(event) => onTypeChange(event.target.value as NotificationTypeFilter)}
            >
              <option value="ALL">All Types</option>
              {NOTIFICATION_TYPES.map((notificationType: NotificationType) => (
                <option key={notificationType} value={notificationType}>
                  {formatNotificationType(notificationType)}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] transition hover:border-[var(--spring-green)] hover:text-[var(--spring-olive)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>
    </section>
  );
}
