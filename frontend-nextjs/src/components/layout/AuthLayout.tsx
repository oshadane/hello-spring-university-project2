import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, title }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href={ROUTES.HOME} className="text-3xl font-bold text-primary">
            Hello Spring
          </Link>
          {title && <h1 className="text-2xl font-semibold mt-4">{title}</h1>}
        </div>
        {children}
      </div>
    </div>
  );
};
