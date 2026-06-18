'use client';

import { useAuthContext } from '@/context/AuthContext';
import { AuthUser, UserRole } from '@/types/auth';

/**
 * Convenience hook that wraps AuthContext for backward-compatible usage.
 *
 * Components that previously used `const { isLoggedIn, logout } = useAuth()`
 * will continue to work, and now also have access to user, role, and login.
 */
export function useAuth(): {
  user: AuthUser | null;
  role: UserRole | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  login: (payload: { email: string; password: string }) => Promise<AuthUser>;
  logout: () => void;
} {
  const { user, role, isAuthenticated, isLoading, login, logout } = useAuthContext();

  return {
    user,
    role,
    isLoggedIn: isAuthenticated,
    isLoading,
    login,
    logout,
  };
}

/**
 * Dispatches a custom event so that all mounted auth listeners
 * (e.g. Navbar) immediately reflect a login or logout.
 *
 * @deprecated Prefer using `useAuth().login()` / `useAuth().logout()` which
 * update the AuthContext directly. Kept for backward compatibility with
 * components that import `notifyAuthChange` directly.
 */
export function notifyAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-change'));
  }
}
