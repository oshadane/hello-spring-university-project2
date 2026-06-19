import React from 'react';
import { ChatConversationStatus } from '@/types/chatbot';

export function ChatbotStatusBadge({ status }: { status: ChatConversationStatus }) {
  const classes = status === 'ACTIVE'
    ? 'border-[#bbf7d0] bg-[#f0fdf4] text-[#166534]'
    : 'border-[#e2e8f0] bg-[#f8fafc] text-[#475569]';

  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${classes}`}>
      {status === 'ACTIVE' ? 'Active' : 'Closed'}
    </span>
  );
}
