'use client';

import React, { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  Calendar,
  LayoutDashboard,
  LogOut,
  Package,
  QrCode,
  Search,
  Settings,
  Shield,
  Users,
  Truck,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useAuthContext } from '@/context/AuthContext';

interface AdminLayoutProps {
  children: ReactNode;
}

const navItems = [
  { label: 'Dashboard Overview', href: ROUTES.ADMIN_DASHBOARD, icon: LayoutDashboard },
  { label: 'Products', href: ROUTES.STOCK_PRODUCTS, icon: Package },
  { label: 'Inventory', href: ROUTES.ADMIN_INVENTORY, icon: Truck },
  { label: 'QR Codes', icon: QrCode },
  { label: 'Appointments', href: ROUTES.ADMIN_APPOINTMENTS, icon: Calendar },
  { label: 'Notifications', href: ROUTES.ADMIN_NOTIFICATIONS, icon: Bell },
  { label: 'Customers', icon: Users },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthContext();

  const handleLogout = () => {
    logout();
    router.replace(ROUTES.LOGIN);
  };

  return (
    <div className="min-h-screen flex bg-[#f8f7f2] text-[#20251f]">
      <aside className="hidden md:flex w-64 shrink-0 flex-col border-r border-[#deded5] bg-[#f6f5ef]">
        <div className="px-6 py-7">
          <Link href={ROUTES.ADMIN_DASHBOARD} className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--spring-olive)] text-white">
              <Shield className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-lg font-bold leading-5 text-[var(--spring-olive)]">Hello Spring</span>
              <span className="block text-xs font-medium text-[#6e7569]">Admin</span>
            </span>
          </Link>
        </div>

        <nav className="flex-grow space-y-1 px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.href ? pathname === item.href : false;
            const itemClasses = [
              'flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors',
              isActive
                ? 'bg-[#e8ecdF] text-[var(--spring-olive)] shadow-[inset_3px_0_0_var(--spring-olive)]'
                : item.href
                  ? 'text-[#596052] hover:bg-white hover:text-[var(--spring-olive)]'
                  : 'cursor-not-allowed text-[#9ca194]',
            ].join(' ');

            if (!item.href) {
              return (
                <span key={item.label} className={itemClasses} aria-disabled="true">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
              );
            }

            return (
              <Link key={item.label} href={item.href} className={itemClasses}>
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 px-4 py-6">
          <span
            className="flex h-10 w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 text-sm font-semibold text-[#9ca194]"
            aria-disabled="true"
          >
            <Settings className="h-4 w-4" />
            Settings
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-[#8a4039] transition-colors hover:bg-white"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-grow flex-col">
        <header className="sticky top-0 z-20 border-b border-[#deded5] bg-[#f8f7f2]/95 px-4 py-3 backdrop-blur md:px-6">
          <div className="flex items-center gap-4">
            <Link href={ROUTES.ADMIN_DASHBOARD} className="flex items-center gap-2 md:hidden">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--spring-olive)] text-white">
                <Shield className="h-4 w-4" />
              </span>
              <span className="text-sm font-bold text-[var(--spring-olive)]">Hello Spring</span>
            </Link>

            <div className="relative hidden w-full max-w-md sm:block">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e9687]" />
              <input
                type="search"
                aria-label="Search dashboard"
                placeholder="Search analytics or products..."
                className="h-11 w-full rounded-full border border-transparent bg-[#efeee8] pl-11 pr-4 text-sm text-[#30352e] outline-none transition focus:border-[var(--spring-green)] focus:bg-white focus:ring-4 focus:ring-[var(--spring-green)]/15"
              />
            </div>

            <div className="ml-auto flex items-center gap-3">
              <button
                type="button"
                aria-label="Notifications"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#5b6255] transition hover:bg-white"
              >
                <Bell className="h-4 w-4" />
              </button>
              <div className="hidden h-7 w-px bg-[#deded5] sm:block" />
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d8dece] text-sm font-bold text-[var(--spring-olive)]">
                  {getInitials(user?.fullName)}
                </div>
                <div className="hidden leading-tight sm:block">
                  <p className="text-sm font-bold text-[#2f352d]">{user?.fullName || 'Admin Profile'}</p>
                  <p className="text-xs font-medium text-[#7b8275]">{user?.role || 'OWNER'}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-grow px-4 py-6 md:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
};

function getInitials(name?: string | null): string {
  if (!name) {
    return 'A';
  }

  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'A';
}
