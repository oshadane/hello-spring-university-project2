import { ChatConversation, ChatMessageSender } from '@/types/chatbot';

export function formatDateTime(value?: string | null): string {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatShortDateTime(value?: string | null): string {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function getConversationAudience(conversation: ChatConversation): string {
  return conversation.customerId ? 'Customer' : 'Guest';
}

export function getConversationIdentity(conversation: ChatConversation): string {
  if (conversation.customerId) {
    return `Customer ${shortId(conversation.customerId)}`;
  }

  if (conversation.guestSessionId) {
    return `Guest ${maskGuestSessionId(conversation.guestSessionId)}`;
  }

  return 'Guest session';
}

export function maskGuestSessionId(value: string): string {
  if (value.length <= 12) {
    return value;
  }

  return `${value.slice(0, 8)}...${value.slice(-4)}`;
}

export function shortId(value: string): string {
  return value.length > 8 ? value.slice(0, 8) : value;
}

export function formatSender(sender: ChatMessageSender): string {
  if (sender === 'USER') {
    return 'User';
  }

  if (sender === 'ASSISTANT') {
    return 'Spring Assistant';
  }

  return 'System';
}
