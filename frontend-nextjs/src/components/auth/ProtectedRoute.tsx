'use client';

import React, { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthContext } from '@/context/AuthContext';
import { UserRole } from '@/types/auth';
import { ROUTES } from '@/constants/routes';
import { LoadingState } from '@/components/feedback/LoadingState';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Roles that are allowed to access this route. If omitted, any authenticated user can access. */
  allowedRoles?: UserRole[];
}

/**
 * Wraps a page that requires authentication and optionally specific roles.
 */
export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, role } = useAuthContext();
  const router = useRouter();
  const pathname = usePathname();

  const loginUrl = !isLoading && !isAuthenticated
    ? `${ROUTES.LOGIN}?redirect=${encodeURIComponent(pathname)}`
    : null;
  const roleRedirectUrl = !isLoading && isAuthenticated && allowedRoles && role && !allowedRoles.includes(role)
    ? getRoleHome(role)
    : null;

  useEffect(() => {
    if (loginUrl) {
      router.replace(loginUrl);
      return;
    }

    if (roleRedirectUrl) {
      router.replace(roleRedirectUrl);
    }
  }, [loginUrl, roleRedirectUrl, router]);

  if (isLoading) {
    return <LoadingState fullScreen message="Checking authentication..." />;
  }

  if (loginUrl) {
    return <LoadingState fullScreen message="Redirecting to login..." />;
  }

  if (roleRedirectUrl) {
    return <LoadingState fullScreen message="Redirecting..." />;
  }

  return <>{children}</>;
}

/**
 * Returns the default landing page for a given role.
 */
function getRoleHome(role: UserRole): string {
  switch (role) {
    case 'OWNER':
      return ROUTES.ADMIN_DASHBOARD;
    case 'STOCK_MANAGER':
      return ROUTES.STOCK_PRODUCTS;
    case 'CUSTOMER':
    default:
      return ROUTES.CUSTOMER_PORTAL;
  }
}

export { getRoleHome };
