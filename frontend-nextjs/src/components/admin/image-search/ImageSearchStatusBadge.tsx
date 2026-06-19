import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { ImageSearchStatus } from '@/types/imageSearch';

interface ImageSearchStatusBadgeProps {
  status: ImageSearchStatus;
}

const statusConfig = {
  SUCCESS: {
    label: 'Success',
    classes: 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]',
    icon: CheckCircle2,
  },
  FAILED: {
    label: 'Failed',
    classes: 'border-[#fecaca] bg-[#fef2f2] text-[#991b1b]',
    icon: AlertTriangle,
  },
};

export function ImageSearchStatusBadge({ status }: ImageSearchStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold ${config.classes}`}>
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  );
}
