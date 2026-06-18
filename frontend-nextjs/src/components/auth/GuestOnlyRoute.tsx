'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/context/AuthContext';
import { getRoleHome } from '@/components/auth/ProtectedRoute';
import { LoadingState } from '@/components/feedback/LoadingState';

interface GuestOnlyRouteProps {
  children: React.ReactNode;
}

/**
 * Wraps pages that should only be accessible to unauthenticated users
 * such as login and register.
 */
export function GuestOnlyRoute({ children }: GuestOnlyRouteProps) {
  const { isAuthenticated, isLoading, role } = useAuthContext();
  const router = useRouter();
  const redirectTo = isAuthenticated && role ? getRoleHome(role) : null;

  useEffect(() => {
    if (redirectTo) {
      router.replace(redirectTo);
    }
  }, [redirectTo, router]);

  if (isLoading) {
    return <LoadingState fullScreen message="Loading..." />;
  }

  if (redirectTo) {
    return <LoadingState fullScreen message="Redirecting..." />;
  }

  return <>{children}</>;
}
