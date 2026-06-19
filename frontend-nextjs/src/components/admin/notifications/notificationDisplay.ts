import { NotificationType } from '@/types/notification';

const notificationTypeLabels: Record<NotificationType, string> = {
  REGISTRATION_CONFIRMATION: 'Registration Confirmation',
  EMAIL_VERIFICATION: 'Email Verification',
  APPOINTMENT_CONFIRMATION: 'Booking Confirmation',
  APPOINTMENT_REMINDER: 'Upcoming Appointment Reminder',
  STOCK_STATUS_REMINDER: 'Favorite Stock Reminder',
  PASSWORD_RESET: 'Password Reset',
  ORDER_CONFIRMATION: 'Order Confirmation',
  PAYMENT_RECEIPT: 'Payment Receipt',
};

export function formatNotificationType(type: NotificationType | string): string {
  if (type in notificationTypeLabels) {
    return notificationTypeLabels[type as NotificationType];
  }

  return type
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function formatDateTime(value?: string | null): string {
  if (!value) {
    return '-';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function maskEmail(email?: string | null): string {
  if (!email) {
    return '-';
  }

  const [localPart, domain] = email.split('@');
  if (!localPart || !domain) {
    return email;
  }

  if (localPart.length <= 2) {
    return `${localPart.charAt(0)}***@${domain}`;
  }

  return `${localPart.charAt(0)}***${localPart.charAt(localPart.length - 1)}@${domain}`;
}

export function cleanErrorMessage(errorMessage?: string | null): string {
  if (!errorMessage) {
    return '-';
  }

  const firstLine = errorMessage.split(/\r?\n/)[0] ?? '';
  const withoutStackFrame = firstLine.replace(/\s+at\s+.+$/, '').trim();
  return withoutStackFrame || 'Notification processing failed';
}
