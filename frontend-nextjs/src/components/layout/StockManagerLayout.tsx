import React, { ReactNode } from 'react';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';

interface StockManagerLayoutProps {
  children: ReactNode;
}

export const StockManagerLayout: React.FC<StockManagerLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex bg-base-200">
      {/* Sidebar */}
      <aside className="w-64 bg-base-100 shadow-md hidden md:flex flex-col">
        <div className="p-4 border-b border-base-200">
          <Link href={ROUTES.HOME} className="text-2xl font-bold text-primary">
            Stock Panel
          </Link>
        </div>
        <nav className="flex-grow p-4 space-y-2">
          <Link href={ROUTES.STOCK_PRODUCTS} className="btn btn-ghost w-full justify-start">Products</Link>
          <Link href={ROUTES.STOCK_INVENTORY} className="btn btn-ghost w-full justify-start">Inventory</Link>
          <button className="btn btn-ghost w-full justify-start">QR Codes</button>
        </nav>
        <div className="p-4 border-t border-base-200">
          <button className="btn btn-outline btn-error w-full">Logout</button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow flex flex-col">
        {/* Mobile Header Placeholder */}
        <header className="navbar bg-base-100 md:hidden shadow-sm">
          <div className="flex-1">
            <span className="text-lg font-bold text-primary">Stock Panel</span>
          </div>
        </header>

        <main className="flex-grow p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};
