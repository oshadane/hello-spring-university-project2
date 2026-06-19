import React from 'react';
import { ImageOff } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ImageSearchLog } from '@/types/imageSearch';
import { ImageSearchStatusBadge } from './ImageSearchStatusBadge';
import {
  cleanErrorMessage,
  formatConfidence,
  formatDateTime,
  formatFileSize,
  formatUserType,
} from './imageSearchDisplay';

interface ImageSearchLogsTableProps {
  logs: ImageSearchLog[];
  isLoading: boolean;
  hasFilters: boolean;
}

export function ImageSearchLogsTable({
  logs,
  isLoading,
  hasFilters,
}: ImageSearchLogsTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <span className="loading loading-spinner loading-lg text-[var(--spring-olive)]"></span>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <EmptyState
        icon={<ImageOff className="h-10 w-10" />}
        title={hasFilters ? 'No matching image search logs' : 'No image search logs yet'}
        description={hasFilters ? 'Try changing the status filter.' : 'Image search activity will appear here after users perform searches.'}
        className="py-16"
      />
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-[900px] table-fixed divide-y divide-[#edf0e8]">
          <thead>
            <tr className="text-left text-xs font-bold uppercase tracking-wider text-[#8e9687]">
              <th className="w-36 px-4 py-3">Date</th>
              <th className="w-24 px-4 py-3">User</th>
              <th className="w-44 px-4 py-3">Filename</th>
              <th className="w-24 px-4 py-3">Size</th>
              <th className="w-36 px-4 py-3">Predicted Label</th>
              <th className="w-28 px-4 py-3">Confidence</th>
              <th className="w-28 px-4 py-3">Status</th>
              <th className="w-56 px-4 py-3">Error</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#edf0e8] text-sm">
            {logs.map((log) => {
              const errorMessage = cleanErrorMessage(log.errorMessage);

              return (
                <tr key={log.id} className="bg-white transition hover:bg-[#fafbf7]">
                  <td className="px-4 py-4 align-top text-xs font-semibold text-[#596052]">
                    {formatDateTime(log.createdAt)}
                  </td>
                  <td className="px-4 py-4 align-top">
                    <UserTypeBadge customerId={log.customerId} guestSessionId={log.guestSessionId} />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <p className="truncate font-semibold text-[#30352e]" title={log.originalFilename ?? undefined}>
                      {log.originalFilename || '-'}
                    </p>
                    {log.contentType && (
                      <p className="mt-0.5 truncate text-xs font-medium text-[#8e9687]">
                        {log.contentType}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-4 align-top text-sm font-medium text-[#596052]">
                    {formatFileSize(log.fileSizeBytes)}
                  </td>
                  <td className="px-4 py-4 align-top">
                    <span className="font-bold text-[#2f352d]">
                      {log.predictedLabel || '-'}
                    </span>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <ConfidencePill confidence={log.confidence} />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <ImageSearchStatusBadge status={log.status} />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <p
                      className={`truncate text-xs font-medium ${errorMessage === '-' ? 'text-[#9ca194]' : 'text-[#991b1b]'}`}
                      title={errorMessage}
                    >
                      {errorMessage}
                    </p>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-3 px-4 py-4 lg:hidden">
        {logs.map((log) => {
          const errorMessage = cleanErrorMessage(log.errorMessage);

          return (
            <div
              key={log.id}
              className="rounded-xl border border-[#e1e4dc] bg-[#fafbf7] p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#20251f]">
                    {log.originalFilename || 'Unknown file'}
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#8e9687]">
                    {formatDateTime(log.createdAt)}
                  </p>
                </div>
                <ImageSearchStatusBadge status={log.status} />
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                <div>
                  <p className="font-bold uppercase tracking-wider text-[#8e9687]">User</p>
                  <UserTypeBadge customerId={log.customerId} guestSessionId={log.guestSessionId} />
                </div>
                <div>
                  <p className="font-bold uppercase tracking-wider text-[#8e9687]">Size</p>
                  <p className="mt-0.5 font-semibold text-[#596052]">{formatFileSize(log.fileSizeBytes)}</p>
                </div>
                <div>
                  <p className="font-bold uppercase tracking-wider text-[#8e9687]">Predicted</p>
                  <p className="mt-0.5 font-bold text-[#2f352d]">{log.predictedLabel || '-'}</p>
                </div>
                <div>
                  <p className="font-bold uppercase tracking-wider text-[#8e9687]">Confidence</p>
                  <ConfidencePill confidence={log.confidence} />
                </div>
              </div>

              {errorMessage !== '-' && (
                <p className="truncate text-xs font-medium text-[#991b1b]" title={errorMessage}>
                  {errorMessage}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ─── Small inline sub-components ─── */

function UserTypeBadge({
  customerId,
  guestSessionId,
}: {
  customerId?: string | null;
  guestSessionId?: string | null;
}) {
  const label = formatUserType(customerId, guestSessionId);
  const isCustomer = !!customerId;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-bold ${
        isCustomer
          ? 'border-[#c4b5fd] bg-[#f5f3ff] text-[#5b21b6]'
          : 'border-[#d9ddd1] bg-[#f6f7f3] text-[#596052]'
      }`}
    >
      {label}
    </span>
  );
}

function ConfidencePill({ confidence }: { confidence?: number | null }) {
  const label = formatConfidence(confidence);

  if (label === '-') {
    return <span className="text-sm font-medium text-[#9ca194]">-</span>;
  }

  const value = (confidence ?? 0) * 100;
  const pillColor =
    value >= 80
      ? 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]'
      : value >= 50
        ? 'border-[#fde68a] bg-[#fffbeb] text-[#92400e]'
        : 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]';

  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-bold ${pillColor}`}>
      {label}
    </span>
  );
}
