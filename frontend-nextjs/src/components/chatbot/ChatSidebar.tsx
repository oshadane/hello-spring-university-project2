'use client';

import { HelpCircle, MessageSquare, Plus, Sparkles } from 'lucide-react';
import { ChatConversation } from '@/types/chatbot';

interface ChatSidebarProps {
  conversations: ChatConversation[];
  activeConversationId: string | null;
  isCustomer: boolean;
  isLoading: boolean;
  conversationTitles: Record<string, string>;
  onNewChat: () => void;
  onSelectConversation: (conversationId: string) => void;
}

function formatConversationTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60_000);
  const diffHours = Math.floor(diffMs / 3_600_000);
  const diffDays = Math.floor(diffMs / 86_400_000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function ChatSidebar({
  conversations,
  activeConversationId,
  isCustomer,
  isLoading,
  conversationTitles,
  onNewChat,
  onSelectConversation,
}: ChatSidebarProps) {
  return (
    <aside className="chat-sidebar flex h-full min-h-0 flex-col border-b border-base-200 bg-gradient-to-b from-white to-[#f8f9f6] p-4 lg:w-[280px] lg:border-b-0 lg:border-r">
      {/* Header */}
      <div className="shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--spring-green)]/20 to-[var(--spring-olive)]/10">
            <Sparkles className="h-4 w-4 text-[var(--spring-olive)]" />
          </div>
          <div>
            <h2 className="text-[15px] font-bold tracking-tight text-base-content">
              Spring Assistant
            </h2>
            <p className="text-[11px] text-base-content/40">AI Fashion Concierge</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNewChat}
          className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8a6f6e] to-[#6b5554] px-4 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-md shadow-[#765d5c]/15 transition-all duration-300 hover:shadow-lg hover:shadow-[#765d5c]/25 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4" />
          Start New Chat
        </button>
      </div>

      {/* Conversations list */}
      <div className="mt-6 min-h-0 flex-1">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-base-content/35">
          {isCustomer ? 'Your Chats' : 'Active Chat'}
        </p>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-xl bg-base-200/40"
                style={{ animationDelay: `${item * 100}ms` }}
              />
            ))}
          </div>
        ) : conversations.length > 0 ? (
          <div className="chat-conversation-list flex gap-2 overflow-x-auto pb-1 lg:max-h-[calc(100vh-18rem)] lg:flex-col lg:overflow-y-auto lg:overflow-x-hidden">
            {conversations.map((conversation) => {
              const active = conversation.id === activeConversationId;
              const title = conversationTitles[conversation.id] || 'New Conversation';
              const dateLabel = formatConversationTime(conversation.updatedAt || conversation.createdAt);

              return (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => onSelectConversation(conversation.id)}
                  className={`chat-conversation-item group flex min-w-56 items-center gap-2.5 rounded-xl px-3 py-3 text-left transition-all duration-200 lg:min-w-0 ${
                    active
                      ? 'bg-[var(--spring-olive)] text-white shadow-md shadow-[var(--spring-olive)]/20'
                      : 'bg-white/80 text-base-content/60 ring-1 ring-base-200/60 hover:bg-white hover:text-base-content hover:ring-[var(--spring-green)]/30 hover:shadow-sm'
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      active
                        ? 'bg-white/15'
                        : 'bg-base-200/40 group-hover:bg-[var(--spring-green)]/10'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                  </div>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium">{title}</span>
                    <span className={`block text-[11px] ${active ? 'text-white/55' : 'text-base-content/30'}`}>
                      {dateLabel || conversation.status.toLowerCase()}
                    </span>
                  </span>
                  {active && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/70" />
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-base-200/70 bg-white/60 px-4 py-6 text-center">
            <MessageSquare className="mb-2 h-5 w-5 text-base-content/20" />
            <p className="text-[13px] text-base-content/40">
              {isCustomer
                ? 'Your conversations will appear here.'
                : 'Start chatting to begin a session.'}
            </p>
          </div>
        )}
      </div>

      {/* Help footer */}
      <div className="mt-4 hidden shrink-0 border-t border-base-200/50 pt-4 lg:block">
        <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[13px] text-base-content/40 transition-colors hover:bg-base-200/30 hover:text-base-content/60">
          <HelpCircle className="h-4 w-4" />
          <span>Need assistance?</span>
        </div>
      </div>
    </aside>
  );
}
