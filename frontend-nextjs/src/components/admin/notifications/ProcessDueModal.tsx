import React from 'react';
import { AlertTriangle, Send } from 'lucide-react';

interface ProcessDueModalProps {
  isOpen: boolean;
  isProcessing: boolean;
  error: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

export function ProcessDueModal({
  isOpen,
  isProcessing,
  error,
  onClose,
  onConfirm,
}: ProcessDueModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#20251f]/35 p-4 backdrop-blur-sm">
      <section className="w-full max-w-md rounded-xl border border-[#d9ddd1] bg-white p-6 shadow-xl">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf2e8] text-[var(--spring-olive)]">
            <Send className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-[#20251f]">Process due notifications?</h2>
            <p className="mt-2 text-sm font-medium leading-6 text-[#6b7367]">
              The backend will send due pending notifications and update each log to sent or failed.
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm font-medium text-[#991b1b]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isProcessing}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] transition hover:border-[#b7beae] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-4 text-sm font-bold text-white transition hover:bg-[#3f473c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isProcessing && <span className="loading loading-spinner loading-sm"></span>}
            Process Due
          </button>
        </div>
      </section>
    </div>
  );
}
