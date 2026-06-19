import React from 'react';
import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { NotificationStatus } from '@/types/notification';

interface NotificationStatusBadgeProps {
  status: NotificationStatus;
}

const statusConfig = {
  PENDING: {
    label: 'Scheduled',
    classes: 'border-[#fde68a] bg-[#fffbeb] text-[#92400e]',
    icon: Clock,
  },
  SENT: {
    label: 'Sent',
    classes: 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]',
    icon: CheckCircle2,
  },
  FAILED: {
    label: 'Failed',
    classes: 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]',
    icon: AlertTriangle,
  },
  SKIPPED: {
    label: 'Skipped',
    classes: 'border-[#d9ddd1] bg-[#f6f7f3] text-[#596052]',
    icon: Clock,
  },
};

export function NotificationStatusBadge({ status }: NotificationStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${config.classes}`}>
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  );
}
