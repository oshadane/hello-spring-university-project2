import React from 'react';
import { OrderStatus } from '@/types/order';

interface OrderStatusBadgeProps {
  status: OrderStatus;
  className?: string;
}

export const OrderStatusBadge: React.FC<OrderStatusBadgeProps> = ({ status, className = '' }) => {
  const getBadgeClass = (s: OrderStatus) => {
    switch (s) {
      case OrderStatus.PENDING_PAYMENT:
      case OrderStatus.PENDING_BANK_TRANSFER:
        return 'badge-warning';
      case OrderStatus.CONFIRMED:
      case OrderStatus.PROCESSING:
        return 'badge-info';
      case OrderStatus.READY_FOR_PICKUP:
      case OrderStatus.COMPLETED:
        return 'badge-success';
      case OrderStatus.CANCELLED:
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
