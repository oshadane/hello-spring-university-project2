import { ImageSearchStatus } from '@/types/imageSearch';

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

export function formatConfidence(confidence?: number | null): string {
  if (confidence == null) {
    return '-';
  }

  return `${(confidence * 100).toFixed(1)}%`;
}

export function formatFileSize(bytes?: number | null): string {
  if (bytes == null) {
    return '-';
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatUserType(
  customerId?: string | null,
  guestSessionId?: string | null
): string {
  if (customerId) {
    return 'Customer';
  }

  if (guestSessionId) {
    return 'Guest';
  }

  return 'Unknown';
}

export function cleanErrorMessage(errorMessage?: string | null): string {
  if (!errorMessage) {
    return '-';
  }

  const firstLine = errorMessage.split(/\r?\n/)[0] ?? '';
  const withoutStackFrame = firstLine.replace(/\s+at\s+.+$/, '').trim();
  return withoutStackFrame || 'Image search processing failed';
}

export function formatStatusLabel(status: ImageSearchStatus): string {
  if (status === 'SUCCESS') return 'Success';
  if (status === 'FAILED') return 'Failed';
  return status;
}
