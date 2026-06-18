'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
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
 * Wraps a page that requires authentication and (optionally) specific roles.
 *
 * Behaviour:
 * - While auth is loading → shows a branded full-screen spinner
 * - If not authenticated → redirects to /login?redirect=<currentPath>
 * - If authenticated but role is not in allowedRoles → redirects to role-appropriate home
 * - Otherwise → renders children
 */
export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, role } = useAuthContext();
  const router = useRouter();
  const pathname = usePathname();

  // ── Still checking auth status ──
  if (isLoading) {
    return <LoadingState fullScreen message="Checking authentication..." />;
  }

  // ── Not logged in ──
  if (!isAuthenticated) {
    const loginUrl = `${ROUTES.LOGIN}?redirect=${encodeURIComponent(pathname)}`;
    router.replace(loginUrl);
    // Return spinner while redirect is processing
    return <LoadingState fullScreen message="Redirecting to login..." />;
  }

  // ── Logged in but wrong role ──
  if (allowedRoles && role && !allowedRoles.includes(role)) {
    const home = getRoleHome(role);
    router.replace(home);
    return <LoadingState fullScreen message="Redirecting..." />;
  }

  // ── Authorised ──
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
