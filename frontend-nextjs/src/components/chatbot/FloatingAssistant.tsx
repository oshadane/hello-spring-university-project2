'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { Sparkles, X, Send, Bot, User, MessageCircle, AlertCircle } from 'lucide-react';
import { chatbotService } from '@/services/chatbotService';
import { useAuth } from '@/hooks/useAuth';
import { ChatMessage } from '@/types/chatbot';
import { TypingIndicator } from './TypingIndicator';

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

export function FloatingAssistant() {
  const pathname = usePathname();
  const { isLoggedIn, role } = useAuth();
  const isCustomer = isLoggedIn && role === 'CUSTOMER';
  const isStaff = isLoggedIn && (role === 'OWNER' || role === 'STOCK_MANAGER');

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messageEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Hide the floating assistant on pages where it is redundant or restricted
  const shouldHide =
    pathname === '/assistant' ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/stock-manager') ||
    isStaff;

  const scrollToBottom = useCallback(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isSending, isOpen, scrollToBottom]);

  // Load latest conversation when opened if customer
  useEffect(() => {
    if (!isOpen || !isCustomer || activeConversationId) return;

    const loadLastConversation = async () => {
      try {
        const response = await chatbotService.getMyConversations(0, 1);
        if (response.success && response.data && response.data.length > 0) {
          const lastConv = response.data[0];
          setActiveConversationId(lastConv.id);
          const msgResponse = await chatbotService.getConversationMessages(lastConv.id);
          if (msgResponse.success && msgResponse.data) {
            setMessages(msgResponse.data);
          }
        }
      } catch (err) {
        console.error('Failed to pre-load conversation:', err);
      }
    };

    void loadLastConversation();
  }, [isOpen, isCustomer, activeConversationId]);

  // Auto-resize input textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 100)}px`;
  }, [inputValue]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;

    const text = inputValue.trim();
    if (!text) return;

    const pendingConversationId = activeConversationId || 'pending';
    const pendingUserMessageId = createClientId('user-message');
    const now = new Date().toISOString();
    const optimisticMessage: ChatMessage = {
      id: pendingUserMessageId,
      conversationId: pendingConversationId,
      sender: 'USER',
      message: text,
      createdAt: now,
    };

    setMessages((prev) => [...prev, optimisticMessage]);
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
        throw new Error(response.message || 'Unable to send message.');
      }

      const data = response.data;
      const assistantMessage: ChatMessage = {
        id: data.assistantMessageId,
        conversationId: data.conversationId,
        sender: 'ASSISTANT',
        message: data.reply,
        createdAt: data.createdAt,
      };

      setActiveConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev.map((msg) =>
          msg.id === pendingUserMessageId
            ? { ...msg, id: data.userMessageId, conversationId: data.conversationId }
            : msg
        ),
        assistantMessage,
      ]);
    } catch (err) {
      setMessages((prev) => prev.filter((msg) => msg.id !== pendingUserMessageId));
      setInputValue(text);
      setError(err instanceof Error && err.message ? err.message : 'Spring Assistant is currently unavailable.');
    } finally {
      setIsSending(false);
    }
  };

  if (shouldHide) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {/* Mini Chat Window */}
      {isOpen && (
        <div
          className="mb-4 flex h-[480px] w-[350px] sm:w-[380px] flex-col overflow-hidden rounded-2xl border border-base-200/80 bg-white shadow-2xl animate-[chatFadeIn_0.3s_ease-out]"
          style={{ boxShadow: '0 12px 40px rgba(0,0,0,0.12)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-base-200/60 bg-gradient-to-r from-[var(--spring-olive)] to-[#3d4b36] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
                <Sparkles className="h-4 w-4 text-white" />
                <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 ring-1 ring-[var(--spring-olive)]" />
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold">Spring Assistant</p>
                <p className="text-[10px] text-white/60">AI Fashion Concierge</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="chat-messages-area flex-1 overflow-y-auto bg-[#f8f9f6] px-4 py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--spring-green)]/15 text-[var(--spring-olive)]">
                  <Bot className="h-6 w-6" />
                </div>
                <p className="text-[13px] font-bold text-base-content/75">Welcome to Hello Spring!</p>
                <p className="mt-1 text-[11px] leading-relaxed text-base-content/45 max-w-[220px]">
                  Ask me anything about our clothing categories, sizes, fit guidelines, or store collections.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => {
                  const isUser = msg.sender === 'USER';
                  return (
                    <div
                      key={msg.id}
                      className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
                      style={{ animation: `${isUser ? 'chatSlideLeft' : 'chatSlideRight'} 0.25s ease-out` }}
                    >
                      <div className={`flex max-w-[85%] gap-2 ${isUser ? 'flex-row-reverse' : ''}`}>
                        <div className={`mt-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white text-[10px] ${
                          isUser ? 'bg-[#765d5c]' : 'bg-[var(--spring-olive)]'
                        }`}>
                          {isUser ? <User className="h-3 w-3" /> : <Bot className="h-3 w-3" />}
                        </div>
                        <div className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                          isUser
                            ? 'bg-[var(--spring-olive)] text-white'
                            : 'border border-base-200/60 bg-white text-base-content/75 shadow-sm'
                        }`}>
                          {msg.message}
                        </div>
                      </div>
                    </div>
                  );
                })}
                {isSending && <TypingIndicator />}
                <div ref={messageEndRef} />
              </div>
            )}
          </div>

          {/* Input Form */}
          <form onSubmit={handleSendMessage} className="border-t border-base-200/60 bg-white p-3">
            {error && (
              <div className="mb-2 flex items-start gap-1.5 rounded-lg bg-red-50 p-2 text-[10px] text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                <p>{error}</p>
              </div>
            )}
            <div className="flex items-end gap-2 rounded-2xl border border-base-200 bg-base-100/30 p-1">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    void handleSendMessage(e);
                  }
                }}
                rows={1}
                placeholder="Ask about sizes, styling..."
                className="max-h-24 min-h-[32px] flex-1 resize-none bg-transparent px-3 py-1.5 text-xs outline-none placeholder:text-base-content/30"
              />
              <button
                type="submit"
                disabled={isSending || !inputValue.trim()}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--spring-olive)] text-white transition-all hover:bg-[var(--spring-green-dark)] disabled:bg-base-200 disabled:text-base-content/30"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[var(--spring-olive)] to-[#3d4b36] text-white shadow-xl shadow-[var(--spring-olive)]/20 transition-all duration-300 hover:scale-110 hover:shadow-2xl hover:shadow-[var(--spring-olive)]/35 active:scale-95"
        style={{
          boxShadow: '0 8px 24px rgba(76, 92, 68, 0.3)',
        }}
        aria-label="Open chat assistant"
      >
        {isOpen ? (
          <X className="h-6 w-6 animate-[spin_0.2s_ease-out]" />
        ) : (
          <div className="relative">
            <MessageCircle className="h-6 w-6" />
            <span className="absolute -right-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-red-500 text-[8px] font-bold text-white ring-2 ring-white">
              1
            </span>
          </div>
        )}
      </button>
    </div>
  );
}
