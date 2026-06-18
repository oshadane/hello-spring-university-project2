'use client';

import { Sparkles } from 'lucide-react';
import { ImageSearchResponse } from '@/types/imageSearch';

interface ImageAnalysisCardProps {
  result: ImageSearchResponse;
  previewUrl: string;
}

function formatConfidence(confidence?: number): string | null {
  if (typeof confidence !== 'number') {
    return null;
  }

  const normalized = confidence > 1 ? confidence : confidence * 100;
  return `${Math.round(normalized)}%`;
}

function getConfidenceLevel(confidence?: number): {
  label: string;
  barColor: string;
  textColor: string;
} {
  if (typeof confidence !== 'number') {
    return { label: 'Unknown', barColor: 'bg-base-300', textColor: 'text-base-content/40' };
  }

  const normalized = confidence > 1 ? confidence : confidence * 100;
  if (normalized >= 80) {
    return { label: 'Strong Match', barColor: 'bg-emerald-500', textColor: 'text-emerald-600' };
  }
  if (normalized >= 50) {
    return { label: 'Moderate Match', barColor: 'bg-[var(--spring-green)]', textColor: 'text-[var(--spring-olive)]' };
  }
  return { label: 'Weak Match', barColor: 'bg-amber-400', textColor: 'text-amber-600' };
}

export function ImageAnalysisCard({ result, previewUrl }: ImageAnalysisCardProps) {
  const confidenceDisplay = formatConfidence(result.confidence);
  const confidenceLevel = getConfidenceLevel(result.confidence);
  const normalizedConfidence = typeof result.confidence === 'number'
    ? (result.confidence > 1 ? result.confidence : result.confidence * 100)
    : 0;

  const chips = Array.from(
    new Set(
      [
        result.predictedLabel,
        ...result.results
          .map((item) => item.categoryName || item.color || item.size)
          .filter(Boolean),
      ].filter(Boolean)
    )
  ).slice(0, 5) as string[];

  return (
    <section className="img-search-section-enter mx-auto w-full max-w-6xl overflow-hidden rounded-xl border border-base-200/70 bg-white shadow-sm">
      <div className="grid gap-0 md:grid-cols-[280px_1fr] lg:grid-cols-[340px_1fr]">
        {/* Image */}
        <div className="relative aspect-[4/3] overflow-hidden bg-base-200/50 md:aspect-auto md:min-h-[320px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Uploaded fashion reference"
            className="h-full w-full object-cover"
          />
          {/* Gradient overlays */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-black/10" />

          {/* Mobile-only confidence badge */}
          {confidenceDisplay && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-bold backdrop-blur-sm md:hidden">
              <span className={`h-2 w-2 rounded-full ${confidenceLevel.barColor}`} />
              <span className={confidenceLevel.textColor}>{confidenceDisplay}</span>
            </div>
          )}
        </div>

        {/* Analysis info */}
        <div className="flex flex-col justify-center p-5 sm:p-6 md:p-7 lg:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--spring-green)]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]">
              <Sparkles className="h-3 w-3" />
              AI Analysis
            </span>
          </div>

          <h2 className="text-xl font-[family-name:var(--font-playfair)] font-bold tracking-tight text-base-content sm:text-2xl md:text-3xl">
            {result.predictedLabel || 'Style match completed'}
          </h2>

          <p className="mt-2.5 max-w-2xl text-sm leading-6 text-base-content/55">
            We matched your uploaded reference against the active Hello Spring catalogue and found the closest available styles.
          </p>

          {/* Confidence bar — desktop */}
          {confidenceDisplay && (
            <div className="mt-5 hidden md:block">
              <div className="mb-1.5 flex items-baseline justify-between">
                <span className={`text-xs font-semibold ${confidenceLevel.textColor}`}>
                  {confidenceLevel.label}
                </span>
                <span className="text-sm font-bold text-base-content">
                  {confidenceDisplay}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-base-200/60">
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${confidenceLevel.barColor}`}
                  style={{ width: `${Math.min(normalizedConfidence, 100)}%` }}
                />
              </div>
            </div>
          )}

          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2 md:mt-5">
              {chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full bg-[#eef2ea] px-3 py-1 text-[11px] font-semibold text-[var(--spring-olive)]"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
