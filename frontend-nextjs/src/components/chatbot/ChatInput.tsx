'use client';

import { FormEvent, KeyboardEvent, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

interface ChatInputProps {
  value: string;
  isSending: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function ChatInput({ value, isSending, onChange, onSubmit }: ChatInputProps) {
  const trimmedValue = value.trim();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 128)}px`;
  }, [value]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="chat-input-container group relative rounded-[1.75rem] border border-base-200/80 bg-white p-2 shadow-lg shadow-black/[0.04] transition-all duration-300 focus-within:border-[var(--spring-green)]/40 focus-within:shadow-xl focus-within:shadow-[var(--spring-green)]/[0.06]"
    >
      {/* Subtle focus glow */}
      <div className="pointer-events-none absolute -inset-px rounded-[1.75rem] bg-gradient-to-r from-[var(--spring-green)]/10 via-transparent to-[var(--spring-olive)]/10 opacity-0 transition-opacity duration-300 group-focus-within:opacity-100" />

      <div className="relative flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isSending}
          rows={1}
          maxLength={2000}
          placeholder="Ask about sizing, styling, or stock availability..."
          className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-4 py-3 text-sm leading-5 text-base-content outline-none placeholder:text-base-content/30 disabled:cursor-not-allowed"
        />

        <button
          type="submit"
          disabled={isSending || !trimmedValue}
          className="chat-send-btn flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-0 bg-gradient-to-br from-[#8a6f6e] to-[#6b5554] text-white shadow-md shadow-[#765d5c]/20 transition-all duration-300 hover:shadow-lg hover:shadow-[#765d5c]/30 disabled:from-base-200 disabled:to-base-200 disabled:text-base-content/25 disabled:shadow-none"
          aria-label="Send message"
        >
          {isSending ? (
            <span className="loading loading-spinner loading-sm" aria-hidden="true" />
          ) : (
            <Send className="h-[18px] w-[18px]" />
          )}
        </button>
      </div>
    </form>
  );
}
