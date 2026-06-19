import React from 'react';
import { BellOff } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { NotificationLog } from '@/types/notification';
import { NotificationStatusBadge } from './NotificationStatusBadge';
import {
  cleanErrorMessage,
  formatDateTime,
  formatNotificationType,
  maskEmail,
} from './notificationDisplay';

interface NotificationLogsTableProps {
  logs: NotificationLog[];
  isLoading: boolean;
  hasFilters: boolean;
}

export function NotificationLogsTable({
  logs,
  isLoading,
  hasFilters,
}: NotificationLogsTableProps) {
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
        icon={<BellOff className="h-10 w-10" />}
        title={hasFilters ? 'No matching notification logs' : 'No notification logs yet'}
        description={hasFilters ? 'Try changing the status or type filter.' : 'Notification activity will appear here after the backend creates logs.'}
        className="py-16"
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-[1050px] table-fixed divide-y divide-[#edf0e8]">
        <thead>
          <tr className="text-left text-xs font-bold uppercase tracking-wider text-[#8e9687]">
            <th className="w-36 px-4 py-3">Created At</th>
            <th className="w-48 px-4 py-3">Type</th>
            <th className="w-56 px-4 py-3">Subject</th>
            <th className="w-48 px-4 py-3">Recipient</th>
            <th className="w-32 px-4 py-3">Status</th>
            <th className="w-36 px-4 py-3">Scheduled For</th>
            <th className="w-36 px-4 py-3">Sent At</th>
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
                  <span className="font-bold text-[#2f352d]">
                    {formatNotificationType(log.notificationType)}
                  </span>
                </td>
                <td className="px-4 py-4 align-top">
                  <p className="truncate font-semibold text-[#30352e]" title={log.subject}>
                    {log.subject}
                  </p>
                  {log.appointmentId && (
                    <p className="mt-1 truncate text-xs font-medium text-[#8e9687]" title={log.appointmentId}>
                      Appointment {log.appointmentId}
                    </p>
                  )}
                </td>
                <td className="px-4 py-4 align-top text-sm font-medium text-[#596052]">
                  {maskEmail(log.recipientEmail)}
                </td>
                <td className="px-4 py-4 align-top">
                  <NotificationStatusBadge status={log.status} />
                </td>
                <td className="px-4 py-4 align-top text-xs font-semibold text-[#596052]">
                  {formatDateTime(log.scheduledFor)}
                </td>
                <td className="px-4 py-4 align-top text-xs font-semibold text-[#596052]">
                  {formatDateTime(log.sentAt)}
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
  );
}
