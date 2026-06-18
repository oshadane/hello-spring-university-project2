'use client';

import React from 'react';
import { StockMovement, StockMovementType } from '@/types/inventory';
import { ArrowDownToLine, ArrowUpFromLine, AlertTriangle, SlidersHorizontal, Undo2, Clock, Unlock, Activity } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface StockMovementTableProps {
  movements: StockMovement[];
  isLoading: boolean;
}

interface MovementBadgeConfig {
  label: string;
  icon: LucideIcon;
  classes: string;
}

const movementConfig: Record<StockMovementType, MovementBadgeConfig> = {
  STOCK_IN: {
    label: 'Stock In',
    icon: ArrowDownToLine,
    classes: 'bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]',
  },
  DAMAGED: {
    label: 'Damaged',
    icon: AlertTriangle,
    classes: 'bg-[#fffbeb] text-[#92400e] border-[#fde68a]',
  },
  ADJUSTMENT: {
    label: 'Adjusted',
    icon: SlidersHorizontal,
    classes: 'bg-[#eff6ff] text-[#1e40af] border-[#bfdbfe]',
  },
  STOCK_OUT: {
    label: 'Stock Out',
    icon: ArrowUpFromLine,
    classes: 'bg-[#fef2f2] text-[#991b1b] border-[#fecaca]',
  },
  RETURNED: {
    label: 'Returned',
    icon: Undo2,
    classes: 'bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]',
  },
  RESERVED: {
    label: 'Reserved',
    icon: Clock,
    classes: 'bg-[#fdf4ff] text-[#86198f] border-[#f0abfc]',
  },
  RESERVATION_RELEASED: {
    label: 'Released',
    icon: Unlock,
    classes: 'bg-[#f8fafc] text-[#475569] border-[#e2e8f0]',
  },
};

function formatDateTime(dateStr: string): { date: string; time: string; full: string } {
  const d = new Date(dateStr);
  return {
    date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
    full: d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }),
  };
}

function formatRelativeTime(dateStr: string): string {
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const StockMovementTable: React.FC<StockMovementTableProps> = ({ movements, isLoading }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <span className="loading loading-spinner loading-md text-[var(--spring-olive)]" />
        <p className="mt-3 text-xs font-medium text-[#9ca194]">Loading movements…</p>
      </div>
    );
  }

  if (movements.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f1f3ed] text-[#8e9687]">
          <Activity className="h-5 w-5" />
        </span>
        <p className="mt-3 text-sm font-bold text-[#2f352d]">No movements yet</p>
        <p className="mt-1 text-xs text-[#7b8275]">Stock changes will appear here.</p>
      </div>
    );
  }

  return (
    <>
      {/* ── Desktop table ── */}
      <div className="hidden overflow-hidden rounded-xl border border-[#e6e8e1] md:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#e1e4dc] bg-[#f8f9f5]">
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#7b8275]">Date & Time</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#7b8275]">Product / SKU</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#7b8275]">Type</th>
                <th className="px-5 py-3.5 text-right text-xs font-bold uppercase tracking-wider text-[#7b8275]">Qty</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#7b8275]">Reason</th>
                <th className="px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-[#7b8275]">Performed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf0e8]">
              {movements.map((movement) => {
                const config = movementConfig[movement.movementType] ?? {
                  label: movement.movementType,
                  icon: Activity,
                  classes: 'bg-[#f8fafc] text-[#475569] border-[#e2e8f0]',
                };
                const Icon = config.icon;
                const dt = formatDateTime(movement.createdAt);
                const isPositive = movement.quantity > 0;
                const isNegative = movement.quantity < 0;

                return (
                  <tr key={movement.id} className="transition-colors duration-150 hover:bg-[#fbfbf8]">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-medium text-[#20251f]">{dt.date}</p>
                      <p className="text-xs text-[#9ca194]">{dt.time}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      {movement.productName && (
                        <p className="max-w-[180px] truncate text-sm font-semibold text-[#20251f]">{movement.productName}</p>
                      )}
                      <code className="mt-0.5 inline-block rounded bg-[#f1f3ed] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#596052]">
                        {movement.sku || movement.variantId}
                      </code>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold ${config.classes}`}>
                        <Icon className="h-3 w-3" />
                        {config.label}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className={`text-sm font-bold tabular-nums ${isPositive ? 'text-[#059669]' : isNegative ? 'text-[#dc2626]' : 'text-[#6b7280]'}`}>
                        {isPositive ? '+' : ''}{movement.quantity}
                      </span>
                    </td>
                    <td className="max-w-[200px] px-5 py-3.5">
                      <p className="truncate text-sm text-[#6b7367]" title={movement.reason || ''}>
                        {movement.reason || <span className="text-[#c1c5bb]">—</span>}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-sm text-[#596052]">{movement.performedBy || 'System'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Mobile card view ── */}
      <div className="space-y-3 md:hidden">
        {movements.map((movement) => {
          const config = movementConfig[movement.movementType] ?? {
            label: movement.movementType,
            icon: Activity,
            classes: 'bg-[#f8fafc] text-[#475569] border-[#e2e8f0]',
          };
          const Icon = config.icon;
          const isPositive = movement.quantity > 0;
          const isNegative = movement.quantity < 0;

          return (
            <div
              key={movement.id}
              className="rounded-xl border border-[#e6e8e1] bg-white p-3.5 shadow-sm"
            >
              {/* Top row: badge + quantity + time */}
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold ${config.classes}`}>
                  <Icon className="h-3 w-3" />
                  {config.label}
                </span>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`text-sm font-bold tabular-nums ${isPositive ? 'text-[#059669]' : isNegative ? 'text-[#dc2626]' : 'text-[#6b7280]'}`}
                  >
                    {isPositive ? '+' : ''}{movement.quantity}
                  </span>
                  <span
                    className="text-[10px] font-medium text-[#9ca194]"
                    title={formatDateTime(movement.createdAt).full}
                  >
                    {formatRelativeTime(movement.createdAt)}
                  </span>
                </div>
              </div>

              {/* Product info */}
              <div className="mt-2.5">
                {movement.productName && (
                  <p className="truncate text-xs font-semibold text-[#20251f]">{movement.productName}</p>
                )}
                <p className="mt-0.5 truncate font-mono text-[10px] font-medium text-[#8e9687]">
                  {movement.sku || movement.variantId}
                </p>
              </div>

              {/* Reason */}
              {movement.reason && (
                <p className="mt-2 truncate rounded-md bg-[#f8f9f5] px-2.5 py-1.5 text-[11px] text-[#6b7367]" title={movement.reason}>
                  {movement.reason}
                </p>
              )}

              {/* Performed by */}
              {movement.performedBy && (
                <p className="mt-2 text-[10px] text-[#9ca194]">
                  by <span className="font-semibold text-[#7b8275]">{movement.performedBy}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
};
