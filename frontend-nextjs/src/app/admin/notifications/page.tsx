'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Send } from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { NotificationFilters } from '@/components/admin/notifications/NotificationFilters';
import { NotificationLogsTable } from '@/components/admin/notifications/NotificationLogsTable';
import { NotificationStatsCards } from '@/components/admin/notifications/NotificationStatsCards';
import { ProcessDueModal } from '@/components/admin/notifications/ProcessDueModal';
import { notificationService } from '@/services/notificationService';
import {
  NotificationLog,
  NotificationLogPage,
  NotificationStatusFilter,
  NotificationTypeFilter,
} from '@/types/notification';

const PAGE_SIZE = 10;

export default function AdminNotificationsPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER']}>
      <AdminLayout>
        <AdminNotificationsContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}

function AdminNotificationsContent() {
  const [logsPage, setLogsPage] = useState<NotificationLogPage | null>(null);
  const [statusFilter, setStatusFilter] = useState<NotificationStatusFilter>('ALL');
  const [typeFilter, setTypeFilter] = useState<NotificationTypeFilter>('ALL');
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isProcessModalOpen, setIsProcessModalOpen] = useState(false);
  const [isProcessingDue, setIsProcessingDue] = useState(false);
  const [processError, setProcessError] = useState<string | null>(null);

  const logs = useMemo(() => logsPage?.content ?? [], [logsPage]);
  const hasFilters = statusFilter !== 'ALL' || typeFilter !== 'ALL';

  const loadLogs = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const response = await notificationService.getNotificationLogs({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        type: typeFilter === 'ALL' ? undefined : typeFilter,
        page,
        size: PAGE_SIZE,
        sort: 'createdAt,desc',
      });

      setLogsPage(response.data);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to load notification logs.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [page, statusFilter, typeFilter]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadLogs();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadLogs]);

  const stats = useMemo(() => {
    return logs.reduce(
      (accumulator, log: NotificationLog) => {
        accumulator.total += 1;
        if (log.status === 'PENDING') {
          accumulator.pending += 1;
        }
        if (log.status === 'SENT') {
          accumulator.sent += 1;
        }
        if (log.status === 'FAILED') {
          accumulator.failed += 1;
        }
        return accumulator;
      },
      { total: 0, pending: 0, sent: 0, failed: 0 }
    );
  }, [logs]);

  const handleStatusChange = (nextStatus: NotificationStatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(0);
    setSuccessMessage(null);
  };

  const handleTypeChange = (nextType: NotificationTypeFilter) => {
    setTypeFilter(nextType);
    setPage(0);
    setSuccessMessage(null);
  };

  const handleRefresh = () => {
    setSuccessMessage(null);
    void loadLogs(true);
  };

  const handleProcessDue = async () => {
    setIsProcessingDue(true);
    setProcessError(null);
    setSuccessMessage(null);

    try {
      const response = await notificationService.processDueNotifications();
      setSuccessMessage(response.message || 'Due notifications processed.');
      setIsProcessModalOpen(false);
      await loadLogs(true);
    } catch (caughtError) {
      setProcessError(caughtError instanceof Error ? caughtError.message : 'Unable to process due notifications.');
    } finally {
      setIsProcessingDue(false);
    }
  };

  const totalPages = logsPage?.totalPages ?? 0;
  const canGoPrevious = page > 0;
  const canGoNext = logsPage ? !logsPage.last : false;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-normal text-[#20251f] md:text-4xl">Notification Logs</h1>
          <p className="mt-2 text-sm font-medium text-[#6b7367]">
            Review backend notification activity and process due scheduled messages.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setProcessError(null);
            setIsProcessModalOpen(true);
          }}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#3f473c]"
        >
          <Send className="h-4 w-4" />
          Process Due Notifications
        </button>
      </div>

      {successMessage && (
        <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-5 py-3.5 text-sm font-bold text-[#166534] shadow-sm">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-5 py-3.5 text-sm font-bold text-[#991b1b] shadow-sm">
          {error}
        </div>
      )}

      <NotificationStatsCards
        total={stats.total}
        pending={stats.pending}
        sent={stats.sent}
        failed={stats.failed}
        totalElements={logsPage?.totalElements}
      />

      <NotificationFilters
        status={statusFilter}
        type={typeFilter}
        isRefreshing={isRefreshing}
        onStatusChange={handleStatusChange}
        onTypeChange={handleTypeChange}
        onRefresh={handleRefresh}
      />

      <section className="rounded-xl border border-[#d9ddd1] bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-[#edf0e8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#20251f]">Logs</h2>
            <p className="text-xs font-medium text-[#8e9687]">
              Sorted by newest created log first
            </p>
          </div>
          {isRefreshing && (
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--spring-olive)]">
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              Refreshing
            </span>
          )}
        </div>

        <NotificationLogsTable
          logs={logs}
          isLoading={isLoading}
          hasFilters={hasFilters}
        />

        {logsPage && totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-[#edf0e8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-[#6b7367]">
              Page {page + 1} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((currentPage) => Math.max(0, currentPage - 1))}
                disabled={!canGoPrevious || isLoading || isRefreshing}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] transition hover:border-[var(--spring-green)] hover:text-[var(--spring-olive)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((currentPage) => currentPage + 1)}
                disabled={!canGoNext || isLoading || isRefreshing}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] transition hover:border-[var(--spring-green)] hover:text-[var(--spring-olive)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <ProcessDueModal
        isOpen={isProcessModalOpen}
        isProcessing={isProcessingDue}
        error={processError}
        onClose={() => {
          if (!isProcessingDue) {
            setIsProcessModalOpen(false);
          }
        }}
        onConfirm={handleProcessDue}
      />
    </div>
  );
}
