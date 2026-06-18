'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, type ReactNode } from 'react';
import { AuthUser, UserRole } from '@/types/auth';
import { ApiResponse } from '@/types/api';
import { getAccessToken, setAuthTokens, clearAuthTokens } from '@/lib/auth/authStorage';
import { apiGet, apiPost } from '@/lib/api/apiClient';
import { API_ROUTES } from '@/constants/api';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

interface LoginPayload {
  email: string;
  password: string;
}

interface LoginResponseData {
  accessToken: string;
  refreshToken?: string;
  user?: AuthUser;
}

interface AuthContextValue {
  /** The currently authenticated user, or null */
  user: AuthUser | null;
  /** Shortcut to user.role */
  role: UserRole | null;
  /** True while the initial auth check is in progress */
  isLoading: boolean;
  /** True when user is non-null */
  isAuthenticated: boolean;
  /** Authenticate with email/password. Returns the user on success. */
  login: (payload: LoginPayload) => Promise<AuthUser>;
  /** Clear tokens & reset state */
  logout: () => void;
  /** Re-fetch the user profile from /api/me */
  refreshUser: () => Promise<void>;
}

// ──────────────────────────────────────────────
// Context
// ──────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ──────────────────────────────────────────────
// Custom event helper
// ──────────────────────────────────────────────

function notifyAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('auth-change'));
  }
}

// ──────────────────────────────────────────────
// Provider
// ──────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ── Fetch current user from /api/me ──
  const fetchUser = useCallback(async () => {
    const token = getAccessToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiGet<ApiResponse<AuthUser>>(API_ROUTES.AUTH_ME);
      if (response.success && response.data) {
        setUser(response.data);
      } else {
        // Token is invalid / expired
        clearAuthTokens();
        setUser(null);
      }
    } catch {
      // 401 or network error — clear stale tokens
      clearAuthTokens();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // ── Initial load ──
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void fetchUser();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [fetchUser]);

  // ── Sync across tabs / components ──
  useEffect(() => {
    const handleChange = () => {
      const token = getAccessToken();
      if (!token) {
        setUser(null);
      } else if (!user) {
        // Token appeared (e.g. login in another tab) — re-fetch
        fetchUser();
      }
    };

    window.addEventListener('auth-change', handleChange);
    window.addEventListener('storage', handleChange);

    return () => {
      window.removeEventListener('auth-change', handleChange);
      window.removeEventListener('storage', handleChange);
    };
  }, [user, fetchUser]);

  // ── Login ──
  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const response = await apiPost<LoginPayload, ApiResponse<LoginResponseData>>(
      API_ROUTES.AUTH_LOGIN,
      payload
    );

    if (!response.success || !response.data) {
      throw new Error(response.message || 'Login failed. Please check your credentials.');
    }

    const { accessToken, refreshToken, user: returnedUser } = response.data;
    setAuthTokens(accessToken, refreshToken);

    // If the login response includes the user, use it. Otherwise fetch /api/me.
    let authenticatedUser: AuthUser;
    if (returnedUser) {
      authenticatedUser = returnedUser;
    } else {
      const meResponse = await apiGet<ApiResponse<AuthUser>>(API_ROUTES.AUTH_ME);
      if (!meResponse.success || !meResponse.data) {
        throw new Error('Failed to fetch user profile after login.');
      }
      authenticatedUser = meResponse.data;
    }

    setUser(authenticatedUser);
    notifyAuthChange();
    return authenticatedUser;
  }, []);

  // ── Logout ──
  const logout = useCallback(() => {
    clearAuthTokens();
    setUser(null);
    notifyAuthChange();
  }, []);

  // ── Refresh user ──
  const refreshUser = useCallback(async () => {
    await fetchUser();
  }, [fetchUser]);

  // ── Memoised value ──
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      role: user?.role ?? null,
      isLoading,
      isAuthenticated: user !== null,
      login,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ──────────────────────────────────────────────
// Hook
// ──────────────────────────────────────────────

export function useAuthContext(): AuthContextValue {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
}
