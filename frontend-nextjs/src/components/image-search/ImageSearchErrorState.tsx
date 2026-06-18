'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';

interface ImageSearchErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
}

export function ImageSearchErrorState({
  title = 'Visual search unavailable',
  message,
  onRetry,
  isRetrying,
}: ImageSearchErrorStateProps) {
  return (
    <section className="mx-auto w-full max-w-3xl rounded-lg border border-red-100 bg-red-50/80 p-6 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-500">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <h2 className="text-base font-bold text-red-700">
            {title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-red-600/85">
            {message}
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={isRetrying}
              className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRetrying ? (
                <span className="loading loading-spinner loading-xs" aria-hidden="true" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              Try Again
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
