'use client';

import { Bot, User, Copy, Check } from 'lucide-react';
import { ChatMessage } from '@/types/chatbot';
import { useState } from 'react';

function formatMessageTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function ChatMessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.sender === 'USER';
  const isSystem = message.sender === 'SYSTEM';
  const time = formatMessageTime(message.createdAt);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available
    }
  };

  if (isSystem) {
    return (
      <div className="flex justify-center px-4 py-2" style={{ animation: 'chatFadeIn 0.3s ease-out' }}>
        <p className="rounded-full bg-base-200/50 px-4 py-1.5 text-[11px] font-medium text-base-content/40">
          {message.message}
        </p>
      </div>
    );
  }

  return (
    <article
      className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
      style={{ animation: `${isUser ? 'chatSlideLeft' : 'chatSlideRight'} 0.35s ease-out` }}
    >
      <div className={`group flex max-w-[88%] gap-3 sm:max-w-[76%] ${isUser ? 'flex-row-reverse' : ''}`}>
        {/* Avatar */}
        <div
          className={`mt-6 flex h-8 w-8 shrink-0 items-center justify-center rounded-full shadow-sm ring-2 ring-white ${
            isUser
              ? 'bg-gradient-to-br from-[#8a6f6e] to-[#6b5554] text-white'
              : 'bg-gradient-to-br from-[var(--spring-olive)] to-[#3a4a33] text-white'
          }`}
          aria-hidden="true"
        >
          {isUser ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
        </div>

        <div className={`min-w-0 ${isUser ? 'items-end text-right' : 'items-start text-left'} flex flex-col`}>
          {/* Sender & time label */}
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-base-content/40">
            <span>{isUser ? 'You' : 'Spring Assistant'}</span>
            {time && (
              <>
                <span className="text-base-content/20" aria-hidden="true">·</span>
                <span>{time}</span>
              </>
            )}
          </div>

          {/* Message bubble */}
          <div
            className={`chat-message-bubble relative whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              isUser
                ? 'rounded-tr-md bg-gradient-to-br from-[var(--spring-olive)] to-[#3d4b36] text-white shadow-md shadow-[var(--spring-olive)]/15'
                : 'rounded-tl-md border border-base-200/60 bg-white text-base-content/75 shadow-sm'
            }`}
          >
            {message.message}

            {/* Copy button — assistant messages only */}
            {!isUser && (
              <button
                type="button"
                onClick={handleCopy}
                className="absolute -bottom-3 right-2 flex h-6 w-6 items-center justify-center rounded-full border border-base-200/80 bg-white text-base-content/30 opacity-0 shadow-sm transition-all duration-200 hover:text-base-content/60 group-hover:opacity-100"
                aria-label="Copy message"
              >
                {copied ? (
                  <Check className="h-3 w-3 text-[var(--spring-green-dark)]" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
