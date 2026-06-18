'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Heart } from 'lucide-react';
import { favoriteService } from '@/services/favoriteService';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';

interface FavoriteButtonProps {
  variantId: string;
  isFavorited?: boolean;
  onChanged?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export function FavoriteButton({
  variantId,
  isFavorited = false,
  onChanged,
  className = '',
  children,
}: FavoriteButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn, role } = useAuth();
  const [favoriteState, setFavoriteState] = useState({
    variantId,
    isSaved: isFavorited,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isSaved = favoriteState.variantId === variantId ? favoriteState.isSaved : isFavorited;

  const redirectToLogin = () => {
    router.push(`${ROUTES.LOGIN}?redirect=${encodeURIComponent(pathname)}`);
  };

  const redirectForRole = () => {
    if (role === 'OWNER') {
      router.push(ROUTES.ADMIN_DASHBOARD);
      return;
    }

    if (role === 'STOCK_MANAGER') {
      router.push(ROUTES.STOCK_PRODUCTS);
    }
  };

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (isLoading || !variantId) return;

    if (!isLoggedIn) {
      redirectToLogin();
      return;
    }

    if (role !== 'CUSTOMER') {
      redirectForRole();
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (isSaved) {
        await favoriteService.removeFavorite(variantId);
        setFavoriteState({ variantId, isSaved: false });
      } else {
        await favoriteService.addFavorite(variantId);
        setFavoriteState({ variantId, isSaved: true });
      }
      onChanged?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to update favorite.';
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      className={className}
      onClick={handleClick}
      disabled={isLoading || !variantId}
      data-favorited={isSaved}
      data-loading={isLoading}
      aria-label={isSaved ? 'Remove from favorites' : 'Add to favorites'}
      aria-pressed={isSaved}
      title={errorMessage ?? undefined}
    >
      <Heart
        className={children ? 'w-5 h-5 mr-2' : 'w-3.5 h-3.5'}
        strokeWidth={children ? 1.5 : 1.8}
        fill={isSaved ? 'currentColor' : 'none'}
      />
      {children}
      {isLoading && <span className="loading loading-spinner loading-xs ml-2" aria-hidden="true" />}
    </button>
  );
}
