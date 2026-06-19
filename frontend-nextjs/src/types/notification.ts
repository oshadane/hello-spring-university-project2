import { PaginatedResponse } from './api';

export type NotificationStatus = 'PENDING' | 'SENT' | 'FAILED' | 'SKIPPED';

export type NotificationType =
  | 'REGISTRATION_CONFIRMATION'
  | 'EMAIL_VERIFICATION'
  | 'APPOINTMENT_CONFIRMATION'
  | 'APPOINTMENT_REMINDER'
  | 'STOCK_STATUS_REMINDER'
  | 'PASSWORD_RESET'
  | 'ORDER_CONFIRMATION'
  | 'PAYMENT_RECEIPT';

export interface NotificationLog {
  id: string;
  recipientUserId?: string | null;
  appointmentId?: string | null;
  recipientEmail?: string | null;
  notificationType: NotificationType;
  subject: string;
  status: NotificationStatus;
  scheduledFor?: string | null;
  sentAt?: string | null;
  errorMessage?: string | null;
  createdAt: string;
}

export interface NotificationLogParams {
  status?: NotificationStatus;
  type?: NotificationType;
  page?: number;
  size?: number;
  sort?: string;
}

export type NotificationLogPage = PaginatedResponse<NotificationLog>;

export type NotificationLogListData = NotificationLogPage | NotificationLog[];

export type NotificationStatusFilter = 'ALL' | NotificationStatus;

export type NotificationTypeFilter = 'ALL' | NotificationType;

export const NOTIFICATION_STATUSES: NotificationStatus[] = ['PENDING', 'SENT', 'FAILED', 'SKIPPED'];

export const NOTIFICATION_TYPES: NotificationType[] = [
  'REGISTRATION_CONFIRMATION',
  'EMAIL_VERIFICATION',
  'APPOINTMENT_CONFIRMATION',
  'APPOINTMENT_REMINDER',
  'STOCK_STATUS_REMINDER',
  'PASSWORD_RESET',
  'ORDER_CONFIRMATION',
  'PAYMENT_RECEIPT',
];
