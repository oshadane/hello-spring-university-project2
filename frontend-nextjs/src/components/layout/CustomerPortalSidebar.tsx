'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Calendar, Heart, LogOut, MessageCircle, User, Package, CreditCard } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';

const CUSTOMER_LINKS = [
  { label: 'My Favorites', href: ROUTES.FAVORITES, icon: Heart },
  { label: 'Orders', href: ROUTES.ORDERS, icon: Package },
  { label: 'Payments', href: ROUTES.PAYMENTS, icon: CreditCard },
  { label: 'Appointments', href: ROUTES.APPOINTMENTS, icon: Calendar },
  { label: 'Spring Assistant', href: ROUTES.ASSISTANT, icon: MessageCircle },
  { label: 'Account Details', href: ROUTES.ACCOUNT, icon: User },
];

function isActivePath(pathname: string, href: string): boolean {
  if (href === ROUTES.FAVORITES) {
    return pathname === ROUTES.FAVORITES || pathname === ROUTES.CUSTOMER_PORTAL;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function CustomerPortalSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push(ROUTES.HOME);
  };

  return (
    <aside className="lg:w-56 shrink-0">
      <div className="sticky top-24">
        <h2 className="text-lg font-bold text-base-content tracking-tight mb-6">
          Customer Portal
        </h2>

        <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          {CUSTOMER_LINKS.map(({ label, href, icon: Icon }) => {
            const active = isActivePath(pathname, href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[var(--spring-green)]/10 text-[var(--spring-olive)]'
                    : 'text-base-content/55 hover:text-base-content hover:bg-base-200/50'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-8 pt-6 border-t border-base-200/70">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors w-full"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
            Log Out
          </button>
        </div>
      </div>
    </aside>
  );
}
