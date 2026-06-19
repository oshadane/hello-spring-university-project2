'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { ImageSearchFilters } from '@/components/admin/image-search/ImageSearchFilters';
import { ImageSearchLogsTable } from '@/components/admin/image-search/ImageSearchLogsTable';
import { ImageSearchStatsCards } from '@/components/admin/image-search/ImageSearchStatsCards';
import { imageSearchService } from '@/services/imageSearchService';
import {
  ImageSearchLog,
  ImageSearchLogPage,
  ImageSearchStatusFilter,
} from '@/types/imageSearch';

const PAGE_SIZE = 10;

export default function AdminImageSearchPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER']}>
      <AdminLayout>
        <AdminImageSearchContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}

function AdminImageSearchContent() {
  const [logsPage, setLogsPage] = useState<ImageSearchLogPage | null>(null);
  const [statusFilter, setStatusFilter] = useState<ImageSearchStatusFilter>('ALL');
  const [page, setPage] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logs = useMemo(() => logsPage?.content ?? [], [logsPage]);
  const hasFilters = statusFilter !== 'ALL';

  const loadLogs = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const response = await imageSearchService.getAdminImageSearchLogs({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        page,
        size: PAGE_SIZE,
        sort: 'createdAt,desc',
      });

      setLogsPage(response.data);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to load image search logs.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadLogs();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadLogs]);

  const stats = useMemo(() => {
    return logs.reduce(
      (accumulator, log: ImageSearchLog) => {
        accumulator.total += 1;
        if (log.status === 'SUCCESS') {
          accumulator.success += 1;
        }
        if (log.status === 'FAILED') {
          accumulator.failed += 1;
        }
        return accumulator;
      },
      { total: 0, success: 0, failed: 0 }
    );
  }, [logs]);

  const handleStatusChange = (nextStatus: ImageSearchStatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(0);
  };

  const handleRefresh = () => {
    void loadLogs(true);
  };

  const totalPages = logsPage?.totalPages ?? 0;
  const canGoPrevious = page > 0;
  const canGoNext = logsPage ? !logsPage.last : false;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div>
        <h1 className="text-3xl font-bold tracking-normal text-[#20251f] md:text-4xl">Image Search Logs</h1>
        <p className="mt-2 text-sm font-medium text-[#6b7367]">
          Monitor AI-powered image search activity across customer and guest sessions.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-5 py-3.5 text-sm font-bold text-[#991b1b] shadow-sm">
          {error}
        </div>
      )}

      <ImageSearchStatsCards
        total={stats.total}
        success={stats.success}
        failed={stats.failed}
        totalElements={logsPage?.totalElements}
      />

      <ImageSearchFilters
        status={statusFilter}
        isRefreshing={isRefreshing}
        onStatusChange={handleStatusChange}
        onRefresh={handleRefresh}
      />

      <section className="rounded-xl border border-[#d9ddd1] bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-[#edf0e8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#20251f]">Logs</h2>
            <p className="text-xs font-medium text-[#8e9687]">
              Sorted by newest search first
            </p>
          </div>
          {isRefreshing && (
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--spring-olive)]">
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              Refreshing
            </span>
          )}
        </div>

        <ImageSearchLogsTable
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
    </div>
  );
}
