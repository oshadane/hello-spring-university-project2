import React from 'react';
import { MessageSquareOff } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ChatConversation } from '@/types/chatbot';
import { ChatbotStatusBadge } from './ChatbotStatusBadge';
import {
  formatDateTime,
  getConversationAudience,
  getConversationIdentity,
  shortId,
} from './chatbotDisplay';

interface ChatbotConversationTableProps {
  conversations: ChatConversation[];
  selectedConversationId: string | null;
  isLoading: boolean;
  hasFilters: boolean;
  onSelectConversation: (conversation: ChatConversation) => void;
}

export function ChatbotConversationTable({
  conversations,
  selectedConversationId,
  isLoading,
  hasFilters,
  onSelectConversation,
}: ChatbotConversationTableProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <span className="loading loading-spinner loading-lg text-[var(--spring-olive)]"></span>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <EmptyState
        icon={<MessageSquareOff className="h-10 w-10" />}
        title={hasFilters ? 'No matching chatbot logs' : 'No chatbot logs yet'}
        description={hasFilters ? 'Try changing the status filter.' : 'Conversations will appear here after customers or guests use Spring Assistant.'}
        className="py-16"
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="mx-auto min-w-[900px] w-full table-fixed divide-y divide-[#edf0e8]">
        <thead>
          <tr className="text-left text-xs font-bold uppercase tracking-wider text-[#8e9687]">
            <th className="w-40 px-4 py-3">Updated</th>
            <th className="w-48 px-4 py-3">Audience</th>
            <th className="w-52 px-4 py-3">Identity</th>
            <th className="w-32 px-4 py-3">Status</th>
            <th className="w-40 px-4 py-3">Created</th>
            <th className="w-48 px-4 py-3">Conversation ID</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#edf0e8] text-sm">
          {conversations.map((conversation) => {
            const isSelected = conversation.id === selectedConversationId;

            return (
              <tr
                key={conversation.id}
                className={`cursor-pointer bg-white transition hover:bg-[#fafbf7] ${isSelected ? 'bg-[#f5f8f0] shadow-[inset_3px_0_0_var(--spring-olive)]' : ''}`}
                onClick={() => onSelectConversation(conversation)}
              >
                <td className="px-4 py-4 align-top text-xs font-semibold text-[#596052]">
                  {formatDateTime(conversation.updatedAt)}
                </td>
                <td className="px-4 py-4 align-top">
                  <span className="font-bold text-[#2f352d]">
                    {getConversationAudience(conversation)}
                  </span>
                </td>
                <td className="px-4 py-4 align-top">
                  <p className="truncate font-semibold text-[#30352e]" title={conversation.customerId || conversation.guestSessionId || undefined}>
                    {getConversationIdentity(conversation)}
                  </p>
                </td>
                <td className="px-4 py-4 align-top">
                  <ChatbotStatusBadge status={conversation.status} />
                </td>
                <td className="px-4 py-4 align-top text-xs font-semibold text-[#596052]">
                  {formatDateTime(conversation.createdAt)}
                </td>
                <td className="px-4 py-4 align-top">
                  <p className="truncate text-xs font-medium text-[#8e9687]" title={conversation.id}>
                    {shortId(conversation.id)}
                  </p>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
