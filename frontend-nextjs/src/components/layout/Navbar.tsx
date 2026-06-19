'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Heart, ShoppingBag, Menu, X, LogOut, LayoutDashboard, Package, User, Camera } from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';

// Public links visible to everyone
const PUBLIC_LINKS = [
  { label: 'Shop', href: ROUTES.PRODUCTS },
  { label: 'Visual Search', href: ROUTES.IMAGE_SEARCH },
  { label: 'Assistant', href: ROUTES.ASSISTANT },
  { label: 'New Arrivals', href: '#' },
  { label: 'Trending', href: '#' },
  { label: 'Collections', href: '#' },
];

export const Navbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, role, isLoggedIn, isLoading, logout } = useAuth();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    router.push(ROUTES.HOME);
  };

  const isActive = (href: string) => {
    if (href === '#') return false;
    return pathname === href || pathname.startsWith(href + '/');
  };

  // ── Role-specific quick links for the right side ──
  const getRoleActions = () => {
    if (!isLoggedIn || !role) return null;

    switch (role) {
      case 'OWNER':
        return (
          <Link
            href={ROUTES.ADMIN_DASHBOARD}
            className={`flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
              isActive(ROUTES.ADMIN_DASHBOARD)
                ? 'text-[var(--spring-olive)]'
                : 'text-base-content/60 hover:text-base-content'
            }`}
          >
            <LayoutDashboard className="h-3.5 w-3.5" strokeWidth={2} />
            Dashboard
          </Link>
        );
      case 'STOCK_MANAGER':
        return (
          <Link
            href={ROUTES.STOCK_PRODUCTS}
            className={`flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
              isActive(ROUTES.STOCK_PRODUCTS)
                ? 'text-[var(--spring-olive)]'
                : 'text-base-content/60 hover:text-base-content'
            }`}
          >
            <Package className="h-3.5 w-3.5" strokeWidth={2} />
            Stock Panel
          </Link>
        );
      case 'CUSTOMER':
        return (
          <div className="flex items-center gap-4">
            <Link
              href={ROUTES.CART}
              className={`flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                isActive(ROUTES.CART)
                  ? 'text-[var(--spring-olive)]'
                  : 'text-base-content/60 hover:text-base-content'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2} />
              Cart
            </Link>
            <Link
              href={ROUTES.CUSTOMER_PORTAL}
              className={`flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                isActive(ROUTES.CUSTOMER_PORTAL)
                  ? 'text-[var(--spring-olive)]'
                  : 'text-base-content/60 hover:text-base-content'
              }`}
            >
              <Heart className="h-3.5 w-3.5" strokeWidth={2} />
              My Portal
            </Link>
          </div>
        );
      default:
        return null;
    }
  };

  // ── Mobile role-specific links ──
  const getMobileRoleLinks = () => {
    if (!isLoggedIn || !role) return null;

    switch (role) {
      case 'OWNER':
        return (
          <Link
            href={ROUTES.ADMIN_DASHBOARD}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive(ROUTES.ADMIN_DASHBOARD)
                ? 'text-[var(--spring-olive)] bg-[var(--spring-green)]/10'
                : 'text-base-content/70 hover:text-base-content hover:bg-base-200/50'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Admin Dashboard
          </Link>
        );
      case 'STOCK_MANAGER':
        return (
          <Link
            href={ROUTES.STOCK_PRODUCTS}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive(ROUTES.STOCK_PRODUCTS)
                ? 'text-[var(--spring-olive)] bg-[var(--spring-green)]/10'
                : 'text-base-content/70 hover:text-base-content hover:bg-base-200/50'
            }`}
          >
            <Package className="h-4 w-4" />
            Stock Panel
          </Link>
        );
      case 'CUSTOMER':
        return (
          <Link
            href={ROUTES.CUSTOMER_PORTAL}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive(ROUTES.CUSTOMER_PORTAL)
                ? 'text-[var(--spring-olive)] bg-[var(--spring-green)]/10'
                : 'text-base-content/70 hover:text-base-content hover:bg-base-200/50'
            }`}
          >
            <Heart className="h-4 w-4" />
            Customer Portal
          </Link>
        );
      default:
        return null;
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-base-200/60">
      <nav className="w-full px-4 md:px-8 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between h-16">
          {/* Brand */}
          <Link
            href={ROUTES.HOME}
            className="text-xl font-bold tracking-tight text-base-content hover:opacity-80 transition-opacity shrink-0"
          >
            Hello Spring
          </Link>

          {/* Center Nav Links — Desktop */}
          <div className="hidden xl:flex items-center gap-1">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className={`relative px-4 py-2 text-[13px] font-medium uppercase tracking-[0.08em] transition-colors ${
                  isActive(link.href)
                    ? 'text-[var(--spring-olive)]'
                    : 'text-base-content/55 hover:text-base-content'
                }`}
              >
                {link.label}
                {isActive(link.href) && (
                  <span className="absolute bottom-0 left-4 right-4 h-[2px] bg-[var(--spring-green-dark)] rounded-full" />
                )}
              </Link>
            ))}
          </div>

          {/* Right Actions — Desktop */}
          <div className="hidden md:flex items-center gap-5">
            {/* Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-base-content/40" />
              </div>
              <input
                type="text"
                placeholder="Search..."
                className="h-9 w-48 xl:w-56 pl-9 pr-3 bg-base-200/40 border border-transparent rounded-full text-sm text-base-content placeholder:text-base-content/40 focus:outline-none focus:bg-white focus:border-base-300 focus:ring-1 focus:ring-[var(--spring-green)]/30 transition-all"
              />
            </div>

            {/* Auth area */}
            {isLoading ? (
              <div className="w-16 h-4 bg-base-200 rounded animate-pulse" />
            ) : isLoggedIn ? (
              <>
                {/* Role-specific actions */}
                {getRoleActions()}

                {/* Divider */}
                <div className="w-px h-5 bg-base-200" />

                {/* User dropdown */}
                <div className="dropdown dropdown-end">
                  <div
                    tabIndex={0}
                    role="button"
                    className="flex items-center gap-2 cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-full bg-[var(--spring-green)]/20 border border-[var(--spring-green)]/30 flex items-center justify-center">
                      <User className="h-4 w-4 text-[var(--spring-olive)]" strokeWidth={2} />
                    </div>
                    <span className="text-[13px] font-medium text-base-content/70 group-hover:text-base-content transition-colors hidden xl:inline max-w-[100px] truncate">
                      {user?.fullName?.split(' ')[0] || 'Account'}
                    </span>
                  </div>
                  <ul
                    tabIndex={0}
                    className="dropdown-content menu bg-white border border-base-200 rounded-xl shadow-lg mt-2 w-52 p-2 z-[100]"
                  >
                    <li className="px-3 py-2 border-b border-base-200 mb-1">
                      <div className="flex flex-col gap-0.5 !bg-transparent !p-0 cursor-default">
                        <span className="text-sm font-semibold text-base-content truncate">
                          {user?.fullName || 'User'}
                        </span>
                        <span className="text-xs text-base-content/50 truncate">
                          {user?.email}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--spring-olive)] mt-0.5">
                          {role}
                        </span>
                      </div>
                    </li>
                    <li>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" strokeWidth={2} />
                        Logout
                      </button>
                    </li>
                  </ul>
                </div>
              </>
            ) : (
              <>
                <Link
                  href={ROUTES.LOGIN}
                  className="text-[13px] font-semibold text-base-content/70 hover:text-base-content transition-colors uppercase tracking-wider whitespace-nowrap"
                >
                  Sign In
                </Link>

                {/* Divider */}
                <div className="w-px h-5 bg-base-200" />

                {/* Guest icons */}
                <Link
                  href={ROUTES.FAVORITES}
                  className="text-base-content/50 hover:text-base-content transition-colors"
                  aria-label="Favorites"
                >
                  <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </Link>
                <Link
                  href={ROUTES.IMAGE_SEARCH}
                  className="text-base-content/50 hover:text-base-content transition-colors"
                  aria-label="Visual search"
                >
                  <Camera className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </Link>
                <Link
                  href={ROUTES.CART}
                  className="text-base-content/50 hover:text-base-content transition-colors relative"
                  aria-label="Shopping cart"
                >
                  <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
                </Link>
              </>
            )}
          </div>

          {/* Hamburger — Mobile */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden p-2 -mr-2 text-base-content/70 hover:text-base-content transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-base-200/60 bg-white">
          <div className="w-full px-4 md:px-8 py-4 flex flex-col gap-1">
            {PUBLIC_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? 'text-[var(--spring-olive)] bg-[var(--spring-green)]/10'
                    : 'text-base-content/70 hover:text-base-content hover:bg-base-200/50'
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Role-specific mobile links */}
            {isLoggedIn && (
              <>
                <div className="h-px bg-base-200 my-2" />
                {getMobileRoleLinks()}
              </>
            )}

            <div className="h-px bg-base-200 my-2" />

            {/* Mobile Search */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-base-content/40" />
              </div>
              <input
                type="text"
                placeholder="Search products..."
                className="h-10 w-full pl-9 pr-3 bg-base-200/40 border border-transparent rounded-lg text-sm text-base-content placeholder:text-base-content/40 focus:outline-none focus:bg-white focus:border-base-300 transition-all"
              />
            </div>

            <div className="h-px bg-base-200 my-2" />

            {/* Auth section */}
            <div className="flex items-center gap-4 px-3 py-2">
              {isLoggedIn ? (
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[var(--spring-green)]/20 border border-[var(--spring-green)]/30 flex items-center justify-center">
                      <User className="h-4 w-4 text-[var(--spring-olive)]" strokeWidth={2} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-base-content truncate max-w-[150px]">
                        {user?.fullName || 'User'}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--spring-olive)]">
                        {role}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-600 transition-colors"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={2} />
                    Logout
                  </button>
                </div>
              ) : (
                <>
                  <Link
                    href={ROUTES.LOGIN}
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-semibold text-[var(--spring-olive)] hover:underline"
                  >
                    Sign In
                  </Link>
                  <Link
                    href={ROUTES.REGISTER}
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-base-content/60 hover:underline"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>

            {/* Guest icons in mobile */}
            {!isLoggedIn && (
              <div className="flex items-center gap-5 px-3 py-2">
                <Link
                  href={ROUTES.FAVORITES}
                  onClick={() => setMobileOpen(false)}
                  className="text-base-content/60 hover:text-base-content transition-colors"
                  aria-label="Favorites"
                >
                  <Heart className="h-5 w-5" strokeWidth={1.5} />
                </Link>
                <Link
                  href={ROUTES.IMAGE_SEARCH}
                  onClick={() => setMobileOpen(false)}
                  className="text-base-content/60 hover:text-base-content transition-colors"
                  aria-label="Visual search"
                >
                  <Camera className="h-5 w-5" strokeWidth={1.5} />
                </Link>
                <Link
                  href={ROUTES.CART}
                  onClick={() => setMobileOpen(false)}
                  className="text-base-content/60 hover:text-base-content transition-colors relative"
                  aria-label="Shopping cart"
                >
                  <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
