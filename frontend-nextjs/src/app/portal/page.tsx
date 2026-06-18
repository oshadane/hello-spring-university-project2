'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Calendar,
  ChevronRight,
  X,
  Clock,
  MapPin,
  ShoppingBag,
  User,
  LogOut,
  Package,
  Sparkles,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/hooks/useAuth';
import { favoriteService } from '@/services/favoriteService';
import { appointmentService } from '@/services/appointmentService';
import { FavoriteItem } from '@/types/favorite';
import { Appointment } from '@/types/appointment';
import { PaginatedResponse } from '@/types/api';
import { ROUTES } from '@/constants/routes';

const SIDEBAR_LINKS = [
  { label: 'My Favorites', icon: Heart, section: 'favorites' },
  { label: 'Appointments', icon: Calendar, section: 'appointments' },
  { label: 'Account Details', icon: User, section: 'account' },
];

// ────────────────────────────────────────────────────────
// Sidebar Navigation
// ────────────────────────────────────────────────────────

// ────────────────────────────────────────────────────────
// Stock badge helper
// ────────────────────────────────────────────────────────

function StockBadge({ quantity }: { quantity: number }) {
  if (quantity <= 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-500 border border-red-100">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
        Out of Stock
      </span>
    );
  }
  if (quantity <= 3) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
        Low Stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
      In Stock
    </span>
  );
}

// ────────────────────────────────────────────────────────
// Appointment status badge
// ────────────────────────────────────────────────────────

function AppointmentStatusBadge({ status }: { status: string }) {
  const config: Record<string, { bg: string; text: string; dot: string; label: string }> = {
    PENDING: { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-400', label: 'Pending' },
    CONFIRMED: { bg: 'bg-green-50', text: 'text-green-600', dot: 'bg-green-400', label: 'Confirmed by shop' },
    REJECTED: { bg: 'bg-red-50', text: 'text-red-500', dot: 'bg-red-400', label: 'Rejected by shop' },
    COMPLETED: { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-400', label: 'Completed' },
    CANCELLED: { bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-400', label: 'Cancelled' },
    NO_SHOW: { bg: 'bg-red-50', text: 'text-red-500', dot: 'bg-red-400', label: 'No Show' },
  };
  const c = config[status] || config.PENDING;
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${c.bg} ${c.text} border border-current/10`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </span>
  );
}

// ────────────────────────────────────────────────────────
// Format helpers
// ────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

function formatTime(timeStr: string): string {
  const [hours, minutes] = timeStr.split(':');
  const h = parseInt(hours, 10);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
}

function normalizeAppointments(
  data: PaginatedResponse<Appointment> | Appointment[]
): Appointment[] {
  return Array.isArray(data) ? data : data.content;
}

// ────────────────────────────────────────────────────────
// Main Page Component
// ────────────────────────────────────────────────────────

export default function CustomerPortalPage() {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <div className="min-h-screen flex flex-col bg-[#fafbf9]">
        <Navbar />
        <CustomerPortalContent />
        <Footer />
      </div>
    </ProtectedRoute>
  );
}

function CustomerPortalContent() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const activeSection: string = 'favorites';

  // ── Data state ──
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [appointmentsLoading, setAppointmentsLoading] = useState(true);
  const [favoritesError, setFavoritesError] = useState<string | null>(null);
  const [appointmentsError, setAppointmentsError] = useState<string | null>(null);
  const [removingFavoriteIds, setRemovingFavoriteIds] = useState<Set<string>>(new Set());

  // ── Fetch favorites ──
  useEffect(() => {
    const fetchFavorites = async () => {
      setFavoritesLoading(true);
      setFavoritesError(null);
      try {
        const res = await favoriteService.getFavorites(0, 20);
        if (res.success) {
          setFavorites(res.data);
        } else {
          setFavoritesError(res.message || 'Unable to load favorites right now.');
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Unable to load favorites right now.';
        setFavoritesError(message);
      } finally {
        setFavoritesLoading(false);
      }
    };
    fetchFavorites();
  }, []);

  // ── Fetch appointments ──
  useEffect(() => {
    const fetchAppointments = async () => {
      setAppointmentsLoading(true);
      setAppointmentsError(null);
      try {
        const res = await appointmentService.getMyAppointments(0, 20);
        if (res.success && res.data) {
          setAppointments(normalizeAppointments(res.data));
        }
      } catch {
        setAppointmentsError('Unable to load appointments right now.');
      } finally {
        setAppointmentsLoading(false);
      }
    };
    fetchAppointments();
  }, []);

  // ── Remove favorite ──
  const handleRemoveFavorite = async (variantId: string) => {
    if (removingFavoriteIds.has(variantId)) return;

    setRemovingFavoriteIds((prev) => new Set(prev).add(variantId));
    setFavoritesError(null);

    try {
      await favoriteService.removeFavorite(variantId);
      setFavorites((prev) => prev.filter((f) => f.variantId !== variantId));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to remove favorite right now.';
      setFavoritesError(message);
    } finally {
      setRemovingFavoriteIds((prev) => {
        const next = new Set(prev);
        next.delete(variantId);
        return next;
      });
      // Silently fail — could add toast later
    }
  };

  // ── Cancel appointment ──
  const handleCancelAppointment = async (appointmentId: string) => {
    try {
      const res = await appointmentService.cancelAppointment(appointmentId);
      if (res.success && res.data) {
        setAppointments((prev) =>
          prev.map((a) => (a.id === appointmentId ? { ...a, status: 'CANCELLED' } : a))
        );
      }
    } catch {
      // Silently fail
    }
  };

  const setActiveSection = (section: string) => {
    if (section === 'appointments') {
      router.push(ROUTES.APPOINTMENTS);
      return;
    }

    if (section === 'account') {
      router.push(ROUTES.ACCOUNT);
      return;
    }

    router.push(ROUTES.FAVORITES);
  };

  const handleLogout = () => {
    logout();
    router.push(ROUTES.HOME);
  };

  const upcomingAppointments = appointments.filter((a) => a.status === 'PENDING' || a.status === 'CONFIRMED');
  const pastAppointments = appointments.filter((a) => a.status !== 'PENDING' && a.status !== 'CONFIRMED');
  const firstName = user?.fullName?.split(' ')[0] || 'there';

  return (
    <main className="flex-grow">
      <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

          {/* ────── Sidebar ────── */}
          <aside className="lg:w-56 shrink-0">
            <div className="sticky top-24">
              {/* Portal title */}
              <h2 className="text-lg font-bold text-base-content tracking-tight mb-6">
                Customer Portal
              </h2>

              <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
                {SIDEBAR_LINKS.map(({ label, icon: Icon, section }) => (
                  <button
                    key={section}
                    onClick={() => setActiveSection(section)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                      activeSection === section
                        ? 'bg-[var(--spring-green)]/10 text-[var(--spring-olive)]'
                        : 'text-base-content/55 hover:text-base-content hover:bg-base-200/50'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.5} />
                    {label}
                  </button>
                ))}
              </nav>

              {/* Logout — desktop */}
              <div className="hidden lg:block mt-8 pt-6 border-t border-base-200/70">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors w-full"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} />
                  Log Out
                </button>
              </div>
            </div>
          </aside>

          {/* ────── Main Content ────── */}
          <div className="flex-grow min-w-0">
            {/* Welcome header */}
            <div className="mb-8 lg:mb-10">
              <h1 className="text-3xl lg:text-4xl font-[family-name:var(--font-playfair)] font-bold text-base-content tracking-tight">
                Welcome back, {firstName}
              </h1>
              <p className="mt-2 text-base-content/55 text-[15px]">
                Here is a curated view of your saved items and upcoming visits.
              </p>
            </div>

            {/* ═══ FAVORITES SECTION ═══ */}
            {(activeSection === 'favorites' || activeSection === 'account') && (
              <section className="mb-10">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-bold text-base-content tracking-tight">
                    Favorites & Saved Items
                  </h2>
                  {favorites.length > 0 && (
                    <Link
                      href={ROUTES.PRODUCTS}
                      className="text-[13px] font-semibold text-base-content/50 hover:text-[var(--spring-olive)] transition-colors flex items-center gap-1"
                    >
                      View All
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>

                {favoritesLoading ? (
                  <FavoritesLoadingSkeleton />
                ) : favoritesError ? (
                  <ErrorCard message={favoritesError} />
                ) : favorites.length === 0 ? (
                  <FavoritesEmptyState />
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {favorites.map((fav) => (
                      <FavoriteCard
                        key={fav.id}
                        item={fav}
                        onRemove={() => handleRemoveFavorite(fav.variantId)}
                        isRemoving={removingFavoriteIds.has(fav.variantId)}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ═══ APPOINTMENTS SECTION ═══ */}
            {(activeSection === 'appointments' || activeSection === 'favorites') && (
              <section className="mb-10">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-xl font-bold text-base-content tracking-tight">
                    In-Store Appointments
                  </h2>
                  <Link
                    href={ROUTES.APPOINTMENTS}
                    className="text-[13px] font-semibold text-base-content/50 hover:text-[var(--spring-olive)] transition-colors flex items-center gap-1"
                  >
                    View All
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                {appointmentsLoading ? (
                  <AppointmentsLoadingSkeleton />
                ) : appointmentsError ? (
                  <ErrorCard message={appointmentsError} />
                ) : appointments.length === 0 ? (
                  <AppointmentsEmptyState />
                ) : (
                  <div className="space-y-4">
                    {/* Upcoming appointments */}
                    {upcomingAppointments.length > 0 && (
                      <div className="bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm">
                        <div className="px-5 py-4 border-b border-base-200/50">
                          <p className="text-[11px] font-bold tracking-[0.12em] uppercase text-[var(--spring-olive)]">
                            Upcoming Visits
                          </p>
                        </div>
                        <div className="divide-y divide-base-200/50">
                          {upcomingAppointments.map((apt) => (
                            <AppointmentCard
                              key={apt.id}
                              appointment={apt}
                              onCancel={() => handleCancelAppointment(apt.id)}
                            />
                          ))}
                        </div>
                        <div className="px-5 py-3 bg-base-200/20 border-t border-base-200/50">
                          <p className="text-xs text-base-content/40">
                            An automated email reminder will be sent one hour before your appointment, including stock updates on your saved items.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Past appointments */}
                    {pastAppointments.length > 0 && (
                      <details className="group">
                        <summary className="cursor-pointer flex items-center gap-2 text-sm font-medium text-base-content/50 hover:text-base-content/70 transition-colors py-2">
                          <ChevronRight className="h-4 w-4 group-open:rotate-90 transition-transform" />
                          Past Appointments ({pastAppointments.length})
                        </summary>
                        <div className="mt-2 bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm">
                          <div className="divide-y divide-base-200/50">
                            {pastAppointments.map((apt) => (
                              <AppointmentCard
                                key={apt.id}
                                appointment={apt}
                                isPast
                              />
                            ))}
                          </div>
                        </div>
                      </details>
                    )}

                    {/* Book new appointment CTA */}
                    <div className="pt-2">
                      <Link
                        href={ROUTES.APPOINTMENT_BOOK}
                        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--spring-olive)] hover:bg-[var(--spring-green-dark)] text-white text-[12px] font-bold uppercase tracking-[0.1em] rounded-lg transition-colors shadow-sm"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        Book New Appointment
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* ═══ ACCOUNT SECTION ═══ */}
            {activeSection === 'account' && (
              <section>
                <h2 className="text-xl font-bold text-base-content tracking-tight mb-5">
                  Account Details
                </h2>
                <div className="bg-white rounded-2xl border border-base-200/70 p-6 shadow-sm">
                  <div className="space-y-5">
                    <AccountRow label="Full Name" value={user?.fullName || '—'} />
                    <AccountRow label="Email" value={user?.email || '—'} />
                    <AccountRow label="Phone" value={user?.phone || 'Not provided'} />
                    <AccountRow label="Member Since" value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'} />
                  </div>
                </div>
              </section>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

// ────────────────────────────────────────────────────────
// Sub-components
// ────────────────────────────────────────────────────────

function FavoriteCard({
  item,
  onRemove,
  isRemoving,
}: {
  item: FavoriteItem;
  onRemove: () => void;
  isRemoving?: boolean;
}) {
  const productHref = item.sku
    ? `/products/sku/${item.sku}`
    : item.productId
      ? `${ROUTES.PRODUCTS}/${item.productId}`
      : ROUTES.PRODUCTS;
  const productName = item.productName || 'Saved item';
  const stockQuantity = item.availableQuantity ?? (item.inStock === false ? 0 : 1);
  const price = item.price ?? 0;

  return (
    <div className="group relative bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
      {/* Remove button */}
      <button
        onClick={onRemove}
        disabled={isRemoving}
        className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm border border-base-200/60 flex items-center justify-center text-base-content/40 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-70 disabled:cursor-not-allowed"
        aria-label="Remove from favorites"
      >
        {isRemoving ? (
          <span className="loading loading-spinner loading-xs" aria-hidden="true" />
        ) : (
          <X className="h-3.5 w-3.5" strokeWidth={2.5} />
        )}
      </button>

      {/* Image */}
      <Link href={productHref} className="block">
        <div className="relative aspect-[4/5] bg-base-200/30 overflow-hidden">
          {item.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={item.imageUrl}
              alt={productName}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Package className="h-10 w-10 text-base-content/15" strokeWidth={1} />
            </div>
          )}
          {/* Stock badge overlay */}
          <div className="absolute bottom-3 left-3">
            <StockBadge quantity={stockQuantity} />
          </div>
        </div>
      </Link>

      {/* Info */}
      <div className="p-4">
        <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-base-content/35 mb-1">
          Hello Spring
        </p>
        <Link
          href={productHref}
          className="text-sm font-semibold text-base-content hover:text-[var(--spring-olive)] transition-colors line-clamp-1"
        >
          {productName}
        </Link>
        {(item.size || item.color) && (
          <p className="text-xs text-base-content/45 mt-0.5">
            {[item.size, item.color].filter(Boolean).join(' · ')}
          </p>
        )}
        <p className="text-sm font-bold text-base-content mt-2">
          ${price.toFixed(2)}
        </p>
      </div>
    </div>
  );
}

function AppointmentCard({
  appointment,
  isPast,
  onCancel,
}: {
  appointment: Appointment;
  isPast?: boolean;
  onCancel?: () => void;
}) {
  return (
    <div className={`px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4 ${isPast ? 'opacity-60' : ''}`}>
      {/* Icon + Info */}
      <div className="flex items-start gap-3.5 flex-grow min-w-0">
        <div className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${
          isPast ? 'bg-base-200/50' : 'bg-[var(--spring-green)]/10'
        }`}>
          <Calendar className={`h-5 w-5 ${isPast ? 'text-base-content/30' : 'text-[var(--spring-olive)]'}`} strokeWidth={1.5} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <AppointmentStatusBadge status={appointment.status} />
          </div>
          <p className="text-sm font-semibold text-base-content">
            {formatDate(appointment.appointmentDate)}
          </p>
          <div className="flex items-center gap-3 mt-1 text-xs text-base-content/50">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              In Store
            </span>
          </div>
          {appointment.notes && (
            <p className="text-xs text-base-content/40 mt-1.5 line-clamp-1 italic">
              &ldquo;{appointment.notes}&rdquo;
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      {!isPast && (appointment.status === 'PENDING' || appointment.status === 'CONFIRMED') && onCancel && (
        <button
          onClick={onCancel}
          className="shrink-0 text-xs font-semibold text-red-400 hover:text-red-600 transition-colors px-3 py-1.5 rounded-lg hover:bg-red-50"
        >
          Cancel
        </button>
      )}
    </div>
  );
}

function AccountRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-0">
      <span className="text-xs font-bold tracking-[0.1em] uppercase text-base-content/35 sm:w-36 shrink-0">
        {label}
      </span>
      <span className="text-sm text-base-content">{value}</span>
    </div>
  );
}

// ────────────────────────────────────────────────────────
// Empty States
// ────────────────────────────────────────────────────────

function FavoritesEmptyState() {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-base-200 p-10 flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-full bg-base-200/40 flex items-center justify-center mb-4">
        <Heart className="h-7 w-7 text-base-content/20" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold text-base-content/70 mb-1.5">
        No favorites yet
      </h3>
      <p className="text-sm text-base-content/45 max-w-xs mb-5">
        Browse our collection and tap the heart icon on any product to start building your wish list.
      </p>
      <Link
        href={ROUTES.PRODUCTS}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--spring-green)] hover:bg-[var(--spring-green-dark)] text-white text-[12px] font-bold uppercase tracking-[0.1em] rounded-lg transition-colors"
      >
        <ShoppingBag className="h-3.5 w-3.5" />
        Browse Products
      </Link>
    </div>
  );
}

function AppointmentsEmptyState() {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-base-200 p-10 flex flex-col items-center text-center">
      <div className="w-16 h-16 rounded-full bg-base-200/40 flex items-center justify-center mb-4">
        <Calendar className="h-7 w-7 text-base-content/20" strokeWidth={1.5} />
      </div>
      <h3 className="text-base font-semibold text-base-content/70 mb-1.5">
        No appointments scheduled
      </h3>
      <p className="text-sm text-base-content/45 max-w-xs mb-5">
        Book a personalized in-store styling session and try on your favorite pieces with an expert stylist.
      </p>
      <Link
        href={ROUTES.APPOINTMENT_BOOK}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--spring-olive)] hover:bg-[var(--spring-green-dark)] text-white text-[12px] font-bold uppercase tracking-[0.1em] rounded-lg transition-colors"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Book Your First Visit
      </Link>
    </div>
  );
}

// ────────────────────────────────────────────────────────
// Loading Skeletons
// ────────────────────────────────────────────────────────

function FavoritesLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm animate-pulse">
          <div className="aspect-[4/5] bg-base-200/40" />
          <div className="p-4 space-y-2">
            <div className="h-2 w-16 bg-base-200/50 rounded" />
            <div className="h-3.5 w-3/4 bg-base-200/50 rounded" />
            <div className="h-3.5 w-16 bg-base-200/50 rounded mt-3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function AppointmentsLoadingSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-base-200/70 overflow-hidden shadow-sm animate-pulse">
      <div className="px-5 py-4 border-b border-base-200/50">
        <div className="h-3 w-28 bg-base-200/50 rounded" />
      </div>
      {[1, 2].map((i) => (
        <div key={i} className="px-5 py-4 flex items-center gap-3.5 border-b border-base-200/30 last:border-b-0">
          <div className="w-10 h-10 rounded-xl bg-base-200/40" />
          <div className="space-y-1.5 flex-grow">
            <div className="h-3 w-20 bg-base-200/50 rounded" />
            <div className="h-3.5 w-40 bg-base-200/50 rounded" />
            <div className="h-2.5 w-32 bg-base-200/40 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ErrorCard({ message }: { message: string }) {
  return (
    <div className="bg-red-50 rounded-2xl border border-red-100 p-6 flex items-start gap-3">
      <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0">
        <X className="h-4 w-4 text-red-500" />
      </div>
      <div>
        <p className="text-sm font-semibold text-red-700 mb-0.5">Something went wrong</p>
        <p className="text-xs text-red-500/80">{message}</p>
      </div>
    </div>
  );
}
