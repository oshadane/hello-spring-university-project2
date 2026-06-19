import React from 'react';
import { Filter, RefreshCw } from 'lucide-react';
import { ChatConversationStatusFilter } from '@/types/chatbot';

interface ChatbotFiltersProps {
  status: ChatConversationStatusFilter;
  isRefreshing: boolean;
  onStatusChange: (status: ChatConversationStatusFilter) => void;
  onRefresh: () => void;
}

export function ChatbotFilters({
  status,
  isRefreshing,
  onStatusChange,
  onRefresh,
}: ChatbotFiltersProps) {
  return (
    <section className="rounded-xl border border-[#d9ddd1] bg-white shadow-sm">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm font-bold text-[#596052]">
          <Filter className="h-4 w-4 text-[var(--spring-olive)]" />
          Filters
        </div>

        <div className="grid gap-3 sm:flex sm:items-center">
          <label className="relative w-full sm:w-56">
            <span className="sr-only">Filter by conversation status</span>
            <select
              className="h-11 w-full appearance-none rounded-lg border border-[#e1e4dc] bg-[#f6f7f3] px-4 text-sm font-bold text-[#596052] outline-none transition focus:border-[var(--spring-green)] focus:bg-white focus:ring-4 focus:ring-[var(--spring-green)]/15"
              value={status}
              onChange={(event) => onStatusChange(event.target.value as ChatConversationStatusFilter)}
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="CLOSED">Closed</option>
            </select>
          </label>

          <button
            type="button"
            onClick={onRefresh}
            disabled={isRefreshing}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] transition hover:border-[var(--spring-green)] hover:text-[var(--spring-olive)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>
    </section>
  );
}
