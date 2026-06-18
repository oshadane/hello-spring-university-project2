'use client';

import Link from 'next/link';
import { Image as ImageIcon, ShoppingBag } from 'lucide-react';
import { ROUTES } from '@/constants/routes';

export function ImageSearchEmptyState() {
  return (
    <section className="mx-auto w-full max-w-3xl rounded-lg border border-dashed border-base-200 bg-white p-10 text-center shadow-sm">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-base-200/50 text-base-content/25">
        <ImageIcon className="h-6 w-6" />
      </div>
      <h2 className="text-lg font-bold text-base-content">
        No similar products found
      </h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-base-content/50">
        We analyzed your image, but there are no active catalogue matches yet. Try a clearer outfit photo or browse the full collection.
      </p>
      <Link
        href={ROUTES.PRODUCTS}
        className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-5 py-3 text-[12px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[var(--spring-green-dark)]"
      >
        <ShoppingBag className="h-4 w-4" />
        Browse Products
      </Link>
    </section>
  );
}
