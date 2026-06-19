'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ChevronRight, Lock, RefreshCw, Sparkles } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ChatEmptyState } from '@/components/chatbot/ChatEmptyState';
import { ChatInput } from '@/components/chatbot/ChatInput';
import { ChatMessageBubble } from '@/components/chatbot/ChatMessageBubble';
import { ChatSidebar } from '@/components/chatbot/ChatSidebar';
import { TypingIndicator } from '@/components/chatbot/TypingIndicator';
import { LoadingState } from '@/components/feedback/LoadingState';
import { CustomerPortalSidebar } from '@/components/layout/CustomerPortalSidebar';
import { chatbotService } from '@/services/chatbotService';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';
import { ChatConversation, ChatMessage } from '@/types/chatbot';

const GUEST_SESSION_STORAGE_KEY = 'hello-spring-chatbot-guest-session-id';

function createClientId(prefix: string): string {
  if (typeof window !== 'undefined' && window.crypto?.randomUUID) {
    return `${prefix}-${window.crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getGuestSessionId(): string {
  if (typeof window === 'undefined') {
    return createClientId('guest');
  }

  const existing = window.localStorage.getItem(GUEST_SESSION_STORAGE_KEY);
  if (existing) {
    return existing;
  }

  const guestSessionId = createClientId('guest');
  window.localStorage.setItem(GUEST_SESSION_STORAGE_KEY, guestSessionId);
  return guestSessionId;
}

function cleanChatError(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }

  return 'Spring Assistant is unavailable right now. Please try again in a moment.';
}

function makeConversationTitle(message: string): string {
  const title = message.trim().replace(/\s+/g, ' ');
  if (!title) {
    return 'New Conversation';
  }

  return title.length > 42 ? `${title.slice(0, 39)}...` : title;
}

function buildLocalMessage(
  id: string,
  conversationId: string,
  sender: ChatMessage['sender'],
  message: string,
  createdAt = new Date().toISOString()
): ChatMessage {
  return {
    id,
    conversationId,
    sender,
    message,
    createdAt,
  };
}

export default function AssistantPage() {
  const { user, role, isLoggedIn, isLoading } = useAuth();
  const isCustomer = isLoggedIn && role === 'CUSTOMER';
  const isStaffRole = isLoggedIn && (role === 'OWNER' || role === 'STOCK_MANAGER');

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationTitles, setConversationTitles] = useState<Record<string, string>>({});
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isLoadingConversations, setIsLoadingConversations] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messageEndRef = useRef<HTMLDivElement | null>(null);

  const visibleConversations = useMemo(() => {
    if (isCustomer) {
      return conversations;
    }

    if (!activeConversationId) {
      return [];
    }

    return conversations.filter((conversation) => conversation.id === activeConversationId);
  }, [activeConversationId, conversations, isCustomer]);

  const scrollToBottom = useCallback(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending, scrollToBottom]);

  const loadConversationMessages = useCallback(
    async (conversationId: string) => {
      if (!isCustomer) {
        return;
      }

      setIsLoadingMessages(true);
      setError(null);
      setActiveConversationId(conversationId);

      try {
        const response = await chatbotService.getConversationMessages(conversationId);
        if (response.success && response.data) {
          setMessages(response.data);

          const firstUserMessage = response.data.find((message) => message.sender === 'USER');
          if (firstUserMessage) {
            setConversationTitles((previous) => ({
              ...previous,
              [conversationId]: makeConversationTitle(firstUserMessage.message),
            }));
          }
        } else {
          setMessages([]);
          setError(response.message || 'Unable to load this conversation.');
        }
      } catch {
        setMessages([]);
        setError('Unable to load this conversation right now.');
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [isCustomer]
  );

  const loadCustomerConversations = useCallback(async () => {
    if (!isCustomer) {
      return;
    }

    setIsLoadingConversations(true);
    setError(null);

    try {
      const response = await chatbotService.getMyConversations(0, 20);
      const customerConversations = response.success && response.data ? response.data : [];
      setConversations(customerConversations);
    } catch {
      setError('Unable to load your chat history right now.');
    } finally {
      setIsLoadingConversations(false);
    }
  }, [isCustomer]);

  useEffect(() => {
    if (isLoading || isStaffRole) {
      return;
    }

    if (!isCustomer) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      void loadCustomerConversations();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [isCustomer, isLoading, isStaffRole, loadCustomerConversations]);

  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setInputValue('');
    setError(null);
  };

  const handleSelectConversation = (conversationId: string) => {
    if (conversationId === activeConversationId) {
      return;
    }

    if (isCustomer) {
      void loadConversationMessages(conversationId);
    }
  };

  const upsertConversation = useCallback(
    (conversationId: string, firstMessage: string, createdAt: string) => {
      const conversation: ChatConversation = {
        id: conversationId,
        customerId: isCustomer ? user?.id ?? null : null,
        guestSessionId: isCustomer ? null : getGuestSessionId(),
        status: 'ACTIVE',
        createdAt,
        updatedAt: createdAt,
      };

      setConversationTitles((previous) => ({
        ...previous,
        [conversationId]: previous[conversationId] || makeConversationTitle(firstMessage),
      }));

      setConversations((previous) => {
        const existing = previous.find((item) => item.id === conversationId);
        const withoutExisting = previous.filter((item) => item.id !== conversationId);

        if (existing) {
          return [{ ...existing, updatedAt: createdAt }, ...withoutExisting];
        }

        return [conversation, ...withoutExisting];
      });
    },
    [isCustomer, user?.id]
  );

  const handleSendMessage = async () => {
    if (isSending) {
      return;
    }

    const text = inputValue.trim();
    if (!text) {
      return;
    }

    const pendingConversationId = activeConversationId || 'pending';
    const pendingUserMessageId = createClientId('user-message');
    const now = new Date().toISOString();
    const optimisticMessage = buildLocalMessage(
      pendingUserMessageId,
      pendingConversationId,
      'USER',
      text,
      now
    );

    setMessages((previous) => [...previous, optimisticMessage]);
    setInputValue('');
    setIsSending(true);
    setError(null);

    try {
      const response = await chatbotService.sendMessage({
        conversationId: activeConversationId || undefined,
        guestSessionId: isCustomer ? undefined : getGuestSessionId(),
        message: text,
      });

      if (!response.success || !response.data) {
        throw new Error(response.message || 'Unable to send your message right now.');
      }

      const data = response.data;
      const assistantMessage = buildLocalMessage(
        data.assistantMessageId,
        data.conversationId,
        'ASSISTANT',
        data.reply,
        data.createdAt
      );

      setActiveConversationId(data.conversationId);
      upsertConversation(data.conversationId, text, data.createdAt);
      setMessages((previous) => [
        ...previous.map((message) =>
          message.id === pendingUserMessageId
            ? {
                ...message,
                id: data.userMessageId,
                conversationId: data.conversationId,
              }
            : message
        ),
        assistantMessage,
      ]);
    } catch (sendError) {
      setMessages((previous) => previous.filter((message) => message.id !== pendingUserMessageId));
      setInputValue(text);
      setError(cleanChatError(sendError));
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return <LoadingState fullScreen message="Opening Spring Assistant..." />;
  }

  const handleSuggestionClick = (prompt: string) => {
    setInputValue(prompt);
  };

  if (isStaffRole) {
    return (
      <div className="min-h-screen bg-[#fafbf9]">
        <Navbar />
        <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-base-content">
            Customer assistant only
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-base-content/55">
            Spring Assistant is available for guests and customers. Staff accounts can continue in their assigned workspace.
          </p>
          <Link
            href={role === 'OWNER' ? ROUTES.ADMIN_DASHBOARD : ROUTES.STOCK_PRODUCTS}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[var(--spring-olive)] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[var(--spring-green-dark)]"
          >
            Go to workspace
            <ChevronRight className="h-4 w-4" />
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f6f2]">
      <Navbar />
      <main className="flex h-[calc(100vh-4rem)] w-full flex-col overflow-hidden bg-[#f8f9f6] lg:flex-row shrink-0">
        {isCustomer && (
          <div className="hidden xl:block h-full overflow-y-auto bg-white border-r border-base-200 shrink-0 px-6 py-8">
            <CustomerPortalSidebar />
          </div>
        )}
        <ChatSidebar
          conversations={visibleConversations}
          activeConversationId={activeConversationId}
          isCustomer={isCustomer}
          isLoading={isLoadingConversations}
          conversationTitles={conversationTitles}
          onNewChat={handleNewChat}
          onSelectConversation={handleSelectConversation}
        />

        <section className="flex min-h-0 flex-1 flex-col">
          {/* Chat area header */}
          <div className="border-b border-base-200/60 bg-white/90 backdrop-blur-sm px-4 py-3 lg:px-8">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--spring-green)]/20 to-[var(--spring-olive)]/10 text-[var(--spring-olive)]">
                  <Sparkles className="h-4 w-4" />
                  {/* Online pulse dot */}
                  <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                  </span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-base-content">Spring Assistant</p>
                  <p className="text-[11px] text-base-content/40">
                    {isCustomer ? 'Customer · chat history enabled' : 'Guest · session chat'}
                  </p>
                </div>
              </div>

              {isCustomer && (
                <button
                  type="button"
                  onClick={() => void loadCustomerConversations()}
                  disabled={isLoadingConversations}
                  className="inline-flex items-center gap-2 rounded-lg border border-base-200/70 bg-white px-3 py-2 text-[11px] font-semibold text-base-content/50 transition-all hover:border-base-300 hover:text-base-content disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${isLoadingConversations ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              )}
            </div>
          </div>

          {/* Messages area */}
          <div className="chat-messages-area min-h-0 flex-1 overflow-y-auto px-4 py-6 lg:px-10">
            {isLoadingMessages ? (
              <div className="mx-auto max-w-4xl space-y-5">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="flex gap-3" style={{ animationDelay: `${item * 100}ms` }}>
                    <div className="h-8 w-8 shrink-0 animate-pulse rounded-full bg-base-200/60" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-24 animate-pulse rounded bg-base-200/50" />
                      <div className={`h-16 ${item === 2 ? 'w-3/4' : 'w-2/3'} animate-pulse rounded-2xl bg-white shadow-sm`} />
                    </div>
                  </div>
                ))}
              </div>
            ) : messages.length === 0 ? (
              <ChatEmptyState isCustomer={isCustomer} onSuggestionClick={handleSuggestionClick} />
            ) : (
              <div className="mx-auto flex max-w-4xl flex-col gap-5 pb-4">
                {messages.map((message) => (
                  <ChatMessageBubble key={message.id} message={message} />
                ))}
                {isSending && <TypingIndicator />}
                <div ref={messageEndRef} />
              </div>
            )}
          </div>

          {/* Input area */}
          <div className="border-t border-base-200/50 bg-gradient-to-t from-[#f5f6f2] to-[#f8f9f6]/95 px-4 py-4 lg:px-10">
            <div className="mx-auto max-w-4xl">
              {error && (
                <div
                  className="mb-3 flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50/80 px-4 py-3 text-[13px] text-red-600"
                  style={{ animation: 'chatFadeIn 0.3s ease-out' }}
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <p>{error}</p>
                </div>
              )}

              <ChatInput
                value={inputValue}
                isSending={isSending}
                onChange={setInputValue}
                onSubmit={handleSendMessage}
              />

              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {['Order status', 'Fit guide', 'Returns policy'].map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => setInputValue(`Tell me about ${topic.toLowerCase()}`)}
                    className="rounded-full border border-base-200/60 bg-white/70 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-base-content/35 transition-all hover:border-[var(--spring-green)]/30 hover:text-base-content/55"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
