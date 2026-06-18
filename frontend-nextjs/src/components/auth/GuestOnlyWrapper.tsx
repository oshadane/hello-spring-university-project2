'use client';

import React from 'react';
import { GuestOnlyRoute } from '@/components/auth/GuestOnlyRoute';

interface GuestOnlyWrapperProps {
  children: React.ReactNode;
}

/**
 * Client component wrapper that applies GuestOnlyRoute guard.
 * Used in Server Component pages that need to redirect authenticated users.
 */
export function GuestOnlyWrapper({ children }: GuestOnlyWrapperProps) {
  return <GuestOnlyRoute>{children}</GuestOnlyRoute>;
}
