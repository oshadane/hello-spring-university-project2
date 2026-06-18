import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';

interface CustomerLayoutProps {
  children: ReactNode;
}

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-base-200">
      <header className="navbar bg-base-100 shadow-sm px-4 lg:px-8">
        <div className="flex-1">
          <Link href={ROUTES.HOME} className="btn btn-ghost normal-case text-xl font-bold text-primary">
            Hello Spring
          </Link>
        </div>
        <div className="flex-none gap-2">
          <Link href={ROUTES.PRODUCTS} className="btn btn-ghost">Shop</Link>
          <Link href={ROUTES.FAVORITES} className="btn btn-ghost">Favorites</Link>
          <Link href={ROUTES.APPOINTMENTS} className="btn btn-ghost">Appointments</Link>
          <button className="btn btn-ghost text-error">Logout</button>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 lg:p-8">
        {children}
      </main>
    </div>
  );
};
