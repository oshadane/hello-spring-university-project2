'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { ImageSearchProductResult } from '@/types/imageSearch';
import { ImageSearchResultCard } from '@/components/image-search/ImageSearchResultCard';

interface ImageSearchResultGridProps {
  results: ImageSearchProductResult[];
}

export function ImageSearchResultGrid({ results }: ImageSearchResultGridProps) {
  if (results.length === 0) {
    return null;
  }

  return (
    <section className="img-search-section-enter mx-auto w-full max-w-6xl">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-base-content sm:text-xl md:text-2xl">
            Similar Sustainable Finds
          </h2>
          <p className="mt-0.5 text-xs text-base-content/40 sm:text-sm">
            {results.length} {results.length === 1 ? 'match' : 'matches'} found in our collection
          </p>
        </div>
        <Link
          href={ROUTES.PRODUCTS}
          className="inline-flex items-center gap-1 self-start text-[12px] font-semibold text-base-content/50 transition-colors hover:text-[var(--spring-olive)] sm:self-auto"
        >
          View full catalogue
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 xs:grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {results.map((result) => (
          <ImageSearchResultCard
            key={result.variantId || result.productId}
            result={result}
          />
        ))}
      </div>
    </section>
  );
}
