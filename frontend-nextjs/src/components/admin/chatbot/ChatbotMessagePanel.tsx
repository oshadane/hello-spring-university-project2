import React from 'react';
import { Bot, Lock, MessageSquare, User } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ChatConversation, ChatMessage } from '@/types/chatbot';
import {
  formatDateTime,
  formatSender,
  formatShortDateTime,
  getConversationIdentity,
  shortId,
} from './chatbotDisplay';

interface ChatbotMessagePanelProps {
  conversation: ChatConversation | null;
  messages: ChatMessage[];
  isLoading: boolean;
  isClosing: boolean;
  error: string | null;
  onCloseConversation: () => void;
}

export function ChatbotMessagePanel({
  conversation,
  messages,
  isLoading,
  isClosing,
  error,
  onCloseConversation,
}: ChatbotMessagePanelProps) {
  return (
    <section className="rounded-xl border border-[#d9ddd1] bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-[#edf0e8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#20251f]">Conversation Messages</h2>
          <p className="mt-1 text-xs font-medium text-[#8e9687]">
            {conversation
              ? `${getConversationIdentity(conversation)} - ${shortId(conversation.id)} - updated ${formatShortDateTime(conversation.updatedAt)}`
              : 'Select a conversation to review its messages'}
          </p>
        </div>

        {conversation && (
          <button
            type="button"
            onClick={onCloseConversation}
            disabled={conversation.status === 'CLOSED' || isClosing}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] transition hover:border-[#8f4037] hover:text-[#8f4037] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {conversation.status === 'CLOSED'
              ? 'Closed'
              : isClosing
                ? 'Closing...'
                : 'Close Conversation'}
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <span className="loading loading-spinner loading-lg text-[var(--spring-olive)]"></span>
        </div>
      ) : error ? (
        <div className="m-5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-5 py-3.5 text-sm font-bold text-[#991b1b]">
          {error}
        </div>
      ) : !conversation ? (
        <EmptyState
          icon={<MessageSquare className="h-10 w-10" />}
          title="No conversation selected"
          description="Choose a chatbot log from the table to view the saved message history."
          className="py-16"
        />
      ) : messages.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-10 w-10" />}
          title="No messages found"
          description="This conversation exists, but no messages were returned by the backend."
          className="py-16"
        />
      ) : (
        <div className="max-h-[620px] space-y-4 overflow-y-auto px-5 py-5">
          {messages.map((message) => {
            const isUser = message.sender === 'USER';
            const isAssistant = message.sender === 'ASSISTANT';
            const Icon = isUser ? User : Bot;

            return (
              <article
                key={message.id}
                className={`rounded-xl border p-4 ${isUser ? 'border-[#d9ddd1] bg-[#fafbf7]' : isAssistant ? 'border-[#e5e7eb] bg-white' : 'border-[#fef3c7] bg-[#fffbeb]'}`}
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${isUser ? 'bg-[#edf2e8] text-[var(--spring-olive)]' : isAssistant ? 'bg-[#f1f5f9] text-[#475569]' : 'bg-[#fef3c7] text-[#92400e]'}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-bold text-[#2f352d]">{formatSender(message.sender)}</span>
                  </div>
                  <span className="text-xs font-semibold text-[#8e9687]">{formatDateTime(message.createdAt)}</span>
                </div>
                <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#596052]">
                  {message.message}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
