import React from 'react';
import { PaymentStatus } from '@/types/payment';

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
  className?: string;
}

export const PaymentStatusBadge: React.FC<PaymentStatusBadgeProps> = ({ status, className = '' }) => {
  const getBadgeClass = (s: PaymentStatus) => {
    switch (s) {
      case PaymentStatus.PENDING:
      case PaymentStatus.AWAITING_BANK_TRANSFER:
        return 'badge-warning';
      case PaymentStatus.BANK_TRANSFER_SUBMITTED:
        return 'badge-info';
      case PaymentStatus.VERIFIED:
      case PaymentStatus.CASH_ON_DELIVERY:
        return 'badge-success';
      case PaymentStatus.REJECTED:
      case PaymentStatus.CANCELLED:
        return 'badge-error';
      default:
        return 'badge-ghost';
    }
  };

  const formatStatus = (s: string) => {
    return s.split('_').map(w => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
  };

  return (
    <div className={`badge ${getBadgeClass(status)} ${className}`}>
      {formatStatus(status)}
    </div>
  );
};
