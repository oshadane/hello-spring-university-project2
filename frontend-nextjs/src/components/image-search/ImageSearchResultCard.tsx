'use client';

import Link from 'next/link';
import { ExternalLink, Package } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { ImageSearchProductResult } from '@/types/imageSearch';

interface ImageSearchResultCardProps {
  result: ImageSearchProductResult;
}

function getStockState(result: ImageSearchProductResult): {
  label: string;
  className: string;
  dotClassName: string;
} {
  const quantity = result.availableQuantity;
  const inStock = result.inStock ?? (typeof quantity === 'number' ? quantity > 0 : undefined);

  if (inStock === false || quantity === 0) {
    return {
      label: 'Out of Stock',
      className: 'bg-red-50 text-red-500 border-red-100',
      dotClassName: 'bg-red-400',
    };
  }

  if (typeof quantity === 'number' && quantity <= 3) {
    return {
      label: 'Low Stock',
      className: 'bg-amber-50 text-amber-600 border-amber-100',
      dotClassName: 'bg-amber-400',
    };
  }

  if (inStock === true || typeof quantity === 'number') {
    return {
      label: 'In Stock',
      className: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      dotClassName: 'bg-emerald-400',
    };
  }

  return {
    label: 'Check Stock',
    className: 'bg-base-200/50 text-base-content/45 border-base-200',
    dotClassName: 'bg-base-content/25',
  };
}

export function ImageSearchResultCard({ result }: ImageSearchResultCardProps) {
  const href = `${ROUTES.PRODUCTS}/${result.productId}`;
  const stock = getStockState(result);

  return (
    <article className="group overflow-hidden rounded-lg border border-base-200/70 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <Link href={href} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-base-200/40">
          {result.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={result.imageUrl}
              alt={result.productName}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Package className="h-10 w-10 text-base-content/15" strokeWidth={1} />
            </div>
          )}
          {result.categoryName && (
            <span className="absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-base-content/55 backdrop-blur-sm">
              {result.categoryName}
            </span>
          )}
        </div>
      </Link>

      <div className="p-4">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-base-content/35">
            {result.sku || 'Hello Spring'}
          </p>
          <span className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${stock.className}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${stock.dotClassName}`} />
            {stock.label}
          </span>
        </div>

        <Link
          href={href}
          className="line-clamp-2 text-sm font-semibold leading-5 text-base-content transition-colors hover:text-[var(--spring-olive)]"
        >
          {result.productName}
        </Link>

        {typeof result.price === 'number' && (
          <p className="mt-2 text-sm font-bold text-base-content">
            ${result.price.toFixed(2)}
          </p>
        )}

        {(result.color || result.size) && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {result.color && (
              <span className="rounded-full bg-[#eef2ea] px-2.5 py-1 text-[10px] font-semibold text-[var(--spring-olive)]">
                {result.color}
              </span>
            )}
            {result.size && (
              <span className="rounded-full border border-base-200 px-2.5 py-1 text-[10px] font-semibold text-base-content/55">
                {result.size}
              </span>
            )}
          </div>
        )}

        {result.matchReason && (
          <p className="mt-3 line-clamp-2 text-xs leading-5 text-base-content/45">
            {result.matchReason}
          </p>
        )}

        <Link
          href={href}
          className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--spring-olive)] transition-colors hover:text-[var(--spring-green-dark)]"
        >
          View product
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </article>
  );
}
