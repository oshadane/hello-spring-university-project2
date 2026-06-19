'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { ChatbotConversationTable } from '@/components/admin/chatbot/ChatbotConversationTable';
import { ChatbotFilters } from '@/components/admin/chatbot/ChatbotFilters';
import { ChatbotMessagePanel } from '@/components/admin/chatbot/ChatbotMessagePanel';
import { ChatbotStatsCards } from '@/components/admin/chatbot/ChatbotStatsCards';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { chatbotService, ChatConversationPage } from '@/services/chatbotService';
import {
  ChatConversation,
  ChatConversationStatusFilter,
  ChatMessage,
} from '@/types/chatbot';

const PAGE_SIZE = 10;

export default function AdminChatbotPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER']}>
      <AdminLayout>
        <AdminChatbotContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}

function AdminChatbotContent() {
  const [conversationPage, setConversationPage] = useState<ChatConversationPage | null>(null);
  const [statusFilter, setStatusFilter] = useState<ChatConversationStatusFilter>('ALL');
  const [page, setPage] = useState(0);
  const [selectedConversation, setSelectedConversation] = useState<ChatConversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isClosingConversation, setIsClosingConversation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messageError, setMessageError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const conversations = useMemo(() => conversationPage?.content ?? [], [conversationPage]);
  const hasFilters = statusFilter !== 'ALL';

  const loadConversations = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const response = await chatbotService.getAdminConversations({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        page,
        size: PAGE_SIZE,
        sort: 'updatedAt,desc',
      });

      setConversationPage(response.data);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to load chatbot logs.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadConversations();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadConversations]);

  const loadMessages = useCallback(async (conversation: ChatConversation) => {
    setSelectedConversation(conversation);
    setMessages([]);
    setMessageError(null);
    setSuccessMessage(null);
    setIsLoadingMessages(true);

    try {
      const response = await chatbotService.getAdminConversationMessages(conversation.id);
      setMessages(response.data ?? []);
    } catch (caughtError) {
      setMessageError(caughtError instanceof Error ? caughtError.message : 'Unable to load conversation messages.');
    } finally {
      setIsLoadingMessages(false);
    }
  }, []);

  const stats = useMemo(() => {
    return conversations.reduce(
      (accumulator, conversation) => {
        accumulator.total += 1;
        if (conversation.status === 'ACTIVE') {
          accumulator.active += 1;
        }
        if (conversation.customerId) {
          accumulator.customer += 1;
        } else {
          accumulator.guest += 1;
        }
        return accumulator;
      },
      { total: 0, active: 0, customer: 0, guest: 0 }
    );
  }, [conversations]);

  const handleStatusChange = (nextStatus: ChatConversationStatusFilter) => {
    setStatusFilter(nextStatus);
    setPage(0);
    setSelectedConversation(null);
    setMessages([]);
    setMessageError(null);
    setSuccessMessage(null);
  };

  const handleRefresh = () => {
    setSuccessMessage(null);
    void loadConversations(true);
  };

  const handleCloseConversation = async () => {
    if (!selectedConversation || selectedConversation.status === 'CLOSED' || isClosingConversation) {
      return;
    }

    setIsClosingConversation(true);
    setMessageError(null);
    setSuccessMessage(null);

    try {
      const response = await chatbotService.closeAdminConversation(selectedConversation.id);
      const closedConversation = response.data ?? {
        ...selectedConversation,
        status: 'CLOSED' as const,
        updatedAt: new Date().toISOString(),
      };

      setSelectedConversation(closedConversation);
      setConversationPage((currentPage) => currentPage
        ? {
            ...currentPage,
            content: currentPage.content.map((conversation) =>
              conversation.id === closedConversation.id ? closedConversation : conversation
            ),
          }
        : currentPage);
      setSuccessMessage(response.message || 'Chat conversation closed.');
      await loadConversations(true);
    } catch (caughtError) {
      setMessageError(caughtError instanceof Error ? caughtError.message : 'Unable to close this conversation.');
    } finally {
      setIsClosingConversation(false);
    }
  };

  const totalPages = conversationPage?.totalPages ?? 0;
  const canGoPrevious = page > 0;
  const canGoNext = conversationPage ? !conversationPage.last : false;

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-normal text-[#20251f] md:text-4xl">Chatbot Logs</h1>
          <p className="mt-2 text-sm font-medium text-[#6b7367]">
            Review saved Spring Assistant conversations from customers and guests.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-5 py-3.5 text-sm font-bold text-[#991b1b] shadow-sm">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-5 py-3.5 text-sm font-bold text-[#166534] shadow-sm">
          {successMessage}
        </div>
      )}

      <ChatbotStatsCards
        total={stats.total}
        active={stats.active}
        customer={stats.customer}
        guest={stats.guest}
        totalElements={conversationPage?.totalElements}
      />

      <ChatbotFilters
        status={statusFilter}
        isRefreshing={isRefreshing}
        onStatusChange={handleStatusChange}
        onRefresh={handleRefresh}
      />

      <section className="rounded-xl border border-[#d9ddd1] bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-[#edf0e8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#20251f]">Conversations</h2>
            <p className="text-xs font-medium text-[#8e9687]">
              Sorted by most recently updated conversation first
            </p>
          </div>
          {isRefreshing && (
            <span className="inline-flex items-center gap-2 text-xs font-bold text-[var(--spring-olive)]">
              <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              Refreshing
            </span>
          )}
        </div>

        <ChatbotConversationTable
          conversations={conversations}
          selectedConversationId={selectedConversation?.id ?? null}
          isLoading={isLoading}
          hasFilters={hasFilters}
          onSelectConversation={(conversation) => void loadMessages(conversation)}
        />

        {conversationPage && totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-[#edf0e8] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-[#6b7367]">
              Page {page + 1} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setPage((currentPage) => Math.max(0, currentPage - 1))}
                disabled={!canGoPrevious || isLoading || isRefreshing}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] transition hover:border-[var(--spring-green)] hover:text-[var(--spring-olive)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((currentPage) => currentPage + 1)}
                disabled={!canGoNext || isLoading || isRefreshing}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] transition hover:border-[var(--spring-green)] hover:text-[var(--spring-olive)] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      <ChatbotMessagePanel
        conversation={selectedConversation}
        messages={messages}
        isLoading={isLoadingMessages}
        isClosing={isClosingConversation}
        error={messageError}
        onCloseConversation={handleCloseConversation}
      />
    </div>
  );
}
