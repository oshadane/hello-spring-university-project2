import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';

interface PublicLayoutProps {
  children: ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-base-200">
      <header className="navbar bg-base-100 shadow-sm px-4 lg:px-8">
        <div className="flex-1">
          <Link href={ROUTES.HOME} className="btn btn-ghost normal-case text-xl font-bold text-primary">
            Hello Spring
          </Link>
        </div>
        <div className="flex-none gap-2">
          <Link href={ROUTES.PRODUCTS} className="btn btn-ghost">Products</Link>
          <Link href={ROUTES.LOGIN} className="btn btn-primary btn-outline">Login</Link>
          <Link href={ROUTES.REGISTER} className="btn btn-primary">Register</Link>
        </div>
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="footer footer-center p-4 bg-base-100 text-base-content">
        <div>
          <p>© {new Date().getFullYear()} Hello Spring. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
