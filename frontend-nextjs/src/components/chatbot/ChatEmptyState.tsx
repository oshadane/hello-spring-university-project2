'use client';

import { Sparkles, ArrowRight } from 'lucide-react';

interface ChatEmptyStateProps {
  isCustomer: boolean;
  onSuggestionClick?: (prompt: string) => void;
}

const PROMPTS = [
  {
    icon: '👗',
    text: 'Which dresses are available in medium?',
  },
  {
    icon: '🎨',
    text: 'Help me pick a color for an appointment',
  },
  {
    icon: '📦',
    text: 'Show me product prices and stock details',
  },
];

export function ChatEmptyState({ isCustomer, onSuggestionClick }: ChatEmptyStateProps) {
  return (
    <div
      className="flex min-h-[400px] flex-col items-center justify-center px-4 text-center"
      style={{ animation: 'chatFadeIn 0.5s ease-out' }}
    >
      {/* Glowing icon backdrop */}
      <div className="chat-empty-icon-ring relative mb-6 flex h-20 w-20 items-center justify-center rounded-full">
        <div className="absolute inset-0 rounded-full bg-[var(--spring-green)]/10 blur-xl" />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[var(--spring-green)]/25 to-[var(--spring-olive)]/15 ring-1 ring-[var(--spring-green)]/20">
          <Sparkles className="h-7 w-7 text-[var(--spring-olive)]" />
        </div>
      </div>

      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--spring-olive)]/60">
        Spring Assistant
      </p>
      <h1 className="bg-gradient-to-r from-base-content to-base-content/70 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
        How can I help today?
      </h1>
      <p className="mt-3 max-w-lg text-sm leading-6 text-base-content/50">
        Ask about Hello Spring products, sizes, colors, availability, store visits, or shopping support.
        {isCustomer
          ? ' Your conversations are saved in the sidebar.'
          : ' Guest chats are available without signing in.'}
      </p>

      <div className="mt-8 grid w-full max-w-3xl grid-cols-1 gap-3 md:grid-cols-3">
        {PROMPTS.map((prompt, index) => (
          <button
            key={prompt.text}
            type="button"
            onClick={() => onSuggestionClick?.(prompt.text)}
            className="chat-suggestion-card group relative overflow-hidden rounded-2xl border border-base-200/70 bg-white px-5 py-4 text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[var(--spring-green)]/40 hover:shadow-md hover:shadow-[var(--spring-green)]/8"
            style={{ animationDelay: `${index * 100 + 200}ms` }}
          >
            {/* Hover glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--spring-green)]/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <div className="relative">
              <span className="mb-2.5 block text-xl">{prompt.icon}</span>
              <span className="block text-[13px] font-medium leading-5 text-base-content/65 transition-colors group-hover:text-base-content/80">
                {prompt.text}
              </span>
              <ArrowRight className="mt-2.5 h-3.5 w-3.5 translate-x-0 text-[var(--spring-olive)]/0 transition-all duration-300 group-hover:translate-x-1 group-hover:text-[var(--spring-olive)]/50" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
