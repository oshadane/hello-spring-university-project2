'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Heart,
  ChevronRight,
  X,
  ShoppingBag,
  Package,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CustomerPortalSidebar } from '@/components/layout/CustomerPortalSidebar';
import { useAuth } from '@/hooks/useAuth';
import { favoriteService } from '@/services/favoriteService';
import { FavoriteItem } from '@/types/favorite';
import { ROUTES } from '@/constants/routes';

function StockBadge({ quantity }: { quantity: number }) {
  if (quantity <= 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-500 border border-red-100">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        Out of Stock
      </span>
    );
  }
  if (quantity <= 3) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        Low Stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
      In Stock
    </span>
  );
}

export default function FavoritesPage() {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <div className="min-h-screen flex flex-col bg-[#fafbf9]">
        <Navbar />
        <FavoritesContent />
        <Footer />
      </div>
    </ProtectedRoute>
  );
}

function FavoritesContent() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState<string | null>(null);
  const [removingFavoriteIds, setRemovingFavoriteIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchFavorites = async () => {
      setFavoritesLoading(true);
      setFavoritesError(null);
      try {
        const res = await favoriteService.getFavorites(0, 50);
        if (res.success) {
          setFavorites(res.data);
        } else {
          setFavoritesError(res.message || 'Unable to load favorites right now.');
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unable to load favorites right now.';
        setFavoritesError(message);
      } finally {
        setFavoritesLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  const handleRemoveFavorite = async (variantId: string) => {
    if (removingFavoriteIds.has(variantId)) return;

    setRemovingFavoriteIds((prev) => new Set(prev).add(variantId));
    setFavoritesError(null);

    try {
      await favoriteService.removeFavorite(variantId);
      setFavorites((prev) => prev.filter((f) => f.variantId !== variantId));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to remove favorite right now.';
      setFavoritesError(message);
    } finally {
      setRemovingFavoriteIds((prev) => {
        const next = new Set(prev);
        next.delete(variantId);
        return next;
      });
    }
  };

  return (
    <main className="flex-grow">
      <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <CustomerPortalSidebar />
          <div className="flex-grow min-w-0">
            <div className="mb-8 lg:mb-10">
              <Link
                href={ROUTES.CUSTOMER_PORTAL}
                className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70 transition-colors hover:text-[var(--spring-olive)]"
              >
                <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                Back to portal
              </Link>
              <h1 className="text-3xl lg:text-4xl font-[family-name:var(--font-playfair)] font-bold text-base-content tracking-tight">
                My Favorites
              </h1>
              <p className="mt-2 text-base-content/55 text-[15px]">
                Your saved items and wish list.
              </p>
            </div>

            <section className="mb-10">
              {favoritesLoading ? (
                <FavoritesLoadingSkeleton />
              ) : favoritesError ? (
                <ErrorCard message={favoritesError} />
              ) : favorites.length === 0 ? (
                <FavoritesEmptyState />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {favorites.map((fav) => (
                    <FavoriteCard
                      key={fav.id}
                      item={fav}
                      onRemove={() => handleRemoveFavorite(fav.variantId)}
                      isRemoving={removingFavoriteIds.has(fav.variantId)}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

function FavoriteCard({
  item,
  onRemove,
  isRemoving,
}: {
  item: FavoriteItem;
  onRemove: () => void;
  isRemoving?: boolean;
}) {
  const productHref = item.sku
    ? `/products/sku/${item.sku}`
    : item.productId
      ? `${ROUTES.PRODUCTS}/${item.productId}`
      : ROUTES.PRODUCTS;
  const productName = item.productName || 'Saved item';
  const stockQuantity = item.availableQuantity ?? (item.inStock === false ? 0 : 1);
  const price = item.price ?? 0;

  return (
    <div className="group relative bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
      <button
        onClick={onRemove}
        disabled={isRemoving}
        className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm border border-base-200/60 flex items-center justify-center text-base-content/40 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-70 disabled:cursor-not-allowed"
        aria-label="Remove from favorites"
      >
        {isRemoving ? (
          <span className="loading loading-spinner loading-xs" aria-hidden="true" />
        ) : (
          <X className="h-3.5 w-3.5" strokeWidth={2.5} />
        )}
      </button>

      <Link href={productHref} className="block">
        <div className="relative aspect-[4/5] bg-base-200/30 overflow-hidden">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={productName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="h-10 w-10 text-base-content/15" strokeWidth={1} />
            </div>
          )}
          <div className="absolute bottom-3 left-3">
            <StockBadge quantity={stockQuantity} />
          </div>
        </div>
      </Link>

      <div className="p-4">
        <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-base-content/35 mb-1">
          Hello Spring
        </p>
        <Link
          href={productHref}
          className="text-sm font-semibold text-base-content hover:text-[var(--spring-olive)] transition-colors line-clamp-1"
        >
          {productName}
        </Link>
        {(item.size || item.color) && (
          <p className="text-xs text-base-content/45 mt-0.5">
            {[item.size, item.color].filter(Boolean).join(' · ')}
          </p>
        )}
        <p className="text-sm font-bold text-base-content mt-2">
          ${price.toFixed(2)}
        </p>
      </div>
    </div>
  );
}

function FavoritesEmptyState() {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-base-200 p-10 flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-full bg-base-200/40 flex items-center justify-center mb-4">
        <Heart className="h-7 w-7 text-base-content/20" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold text-base-content/70 mb-1.5">
        No favorites yet
      </h3>
      <p className="text-sm text-base-content/45 max-w-xs mb-5">
        Browse our collection and tap the heart icon on any product to start building your wish list.
      </p>
      <Link
        href={ROUTES.PRODUCTS}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--spring-green)] hover:bg-[var(--spring-green-dark)] text-white text-[12px] font-bold uppercase tracking-[0.1em] rounded-lg transition-colors"
      >
        <ShoppingBag className="h-3.5 w-3.5" />
        Browse Products
      </Link>
    </div>
  );
}

function FavoritesLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm animate-pulse">
          <div className="aspect-[4/5] bg-base-200/40" />
          <div className="p-4 space-y-2">
            <div className="h-2 w-16 bg-base-200/50 rounded" />
            <div className="h-3.5 w-3/4 bg-base-200/50 rounded" />
            <div className="h-3.5 w-16 bg-base-200/50 rounded mt-3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="bg-red-50 rounded-2xl border border-red-100 p-6 flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
        <X className="h-4 w-4 text-red-500" />
      </div>
      <div>
        <p className="text-sm font-semibold text-red-700 mb-0.5">Something went wrong</p>
        <p className="text-xs text-red-500/80">{message}</p>
      </div>
    </div>
  );
}
