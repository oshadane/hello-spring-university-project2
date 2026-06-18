'use client';

import { Bot } from 'lucide-react';

export function TypingIndicator() {
  return (
    <div className="flex justify-start" style={{ animation: 'chatSlideRight 0.3s ease-out' }}>
      <div className="flex max-w-[76%] gap-3">
        <div className="mt-6 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--spring-olive)] to-[#3a4a33] text-white shadow-sm ring-2 ring-white">
          <Bot className="h-3.5 w-3.5" />
        </div>
        <div>
          <div className="mb-1.5 text-[11px] font-medium text-base-content/40">Spring Assistant</div>
          <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-base-200/60 bg-white px-5 py-3.5 shadow-sm">
            <span className="typing-dot h-2 w-2 rounded-full bg-[var(--spring-olive)]/40" />
            <span className="typing-dot h-2 w-2 rounded-full bg-[var(--spring-olive)]/40" style={{ animationDelay: '0.15s' }} />
            <span className="typing-dot h-2 w-2 rounded-full bg-[var(--spring-olive)]/40" style={{ animationDelay: '0.3s' }} />
            <span className="sr-only">Assistant is typing</span>
          </div>
        </div>
      </div>
    </div>
  );
}
