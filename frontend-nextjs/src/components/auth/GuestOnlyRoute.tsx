'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/context/AuthContext';
import { getRoleHome } from '@/components/auth/ProtectedRoute';
import { LoadingState } from '@/components/feedback/LoadingState';

interface GuestOnlyRouteProps {
  children: React.ReactNode;
}

/**
 * Wraps pages that should only be accessible to unauthenticated users
 * (e.g. login, register).
 *
 * If the user is already logged in, redirects them to their role-appropriate home page.
 */
export function GuestOnlyRoute({ children }: GuestOnlyRouteProps) {
  const { isAuthenticated, isLoading, role } = useAuthContext();
  const router = useRouter();

  // ── Still checking auth status ──
  if (isLoading) {
    return <LoadingState fullScreen message="Loading..." />;
  }

  // ── Already logged in — redirect away ──
  if (isAuthenticated && role) {
    const home = getRoleHome(role);
    router.replace(home);
    return <LoadingState fullScreen message="Redirecting..." />;
  }

  // ── Guest user — show the page ──
  return <>{children}</>;
}
