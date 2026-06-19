import React from 'react';
import { AlertTriangle, Bell, CheckCircle2, Clock, type LucideIcon } from 'lucide-react';

interface NotificationStatsCardsProps {
  total: number;
  pending: number;
  sent: number;
  failed: number;
  totalElements?: number;
}

interface StatCardProps {
  label: string;
  value: number;
  detail: string;
  icon: LucideIcon;
  tone: 'green' | 'amber' | 'rose' | 'slate';
}

const toneConfig = {
  green: {
    iconBg: 'bg-[#edf2e8]',
    iconColor: 'text-[var(--spring-olive)]',
  },
  amber: {
    iconBg: 'bg-[#fef3c7]',
    iconColor: 'text-[#92400e]',
  },
  rose: {
    iconBg: 'bg-[#f8e9e6]',
    iconColor: 'text-[#8f4037]',
  },
  slate: {
    iconBg: 'bg-[#f1f5f9]',
    iconColor: 'text-[#475569]',
  },
};

function StatCard({ label, value, detail, icon: Icon, tone }: StatCardProps) {
  const config = toneConfig[tone];
  const formatted = new Intl.NumberFormat('en-US').format(value);

  return (
    <section className="group relative rounded-xl border border-[#d9ddd1] bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-[#8e9687]">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#20251f]">{formatted}</p>
          <p className="mt-1.5 text-xs font-medium text-[#9ca194]">{detail}</p>
        </div>
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${config.iconBg} ${config.iconColor} transition-transform duration-300 group-hover:scale-110`}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </section>
  );
}

export function NotificationStatsCards({
  total,
  pending,
  sent,
  failed,
  totalElements,
}: NotificationStatsCardsProps) {
  const totalDetail = typeof totalElements === 'number'
    ? `Current page of ${new Intl.NumberFormat('en-US').format(totalElements)} matching logs`
    : 'Current page';

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Notifications"
        value={total}
        detail={totalDetail}
        icon={Bell}
        tone="green"
      />
      <StatCard
        label="Scheduled"
        value={pending}
        detail="Awaiting processing"
        icon={Clock}
        tone="amber"
      />
      <StatCard
        label="Sent"
        value={sent}
        detail="Delivered by backend"
        icon={CheckCircle2}
        tone="slate"
      />
      <StatCard
        label="Failed"
        value={failed}
        detail="Need review"
        icon={AlertTriangle}
        tone="rose"
      />
    </div>
  );
}
