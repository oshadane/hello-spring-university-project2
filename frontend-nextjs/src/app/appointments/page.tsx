'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Calendar,
  CalendarCheck,
  ChevronRight,
  Clock,
  History,
  MapPin,
  PackageCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CustomerPortalSidebar } from '@/components/layout/CustomerPortalSidebar';
import { appointmentService } from '@/services/appointmentService';
import { Appointment, AppointmentStatus } from '@/types/appointment';
import { PaginatedResponse } from '@/types/api';
import { ROUTES } from '@/constants/routes';

/* ── Helpers ── */

function getAppointments(
  value: PaginatedResponse<Appointment> | Appointment[]
): Appointment[] {
  return Array.isArray(value) ? value : value.content;
}

function formatDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatShortDate(date: string): string {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function formatTime(time: string): string {
  const [hours = '0', minutes = '00'] = time.split(':');
  const hour = Number(hours);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes.padStart(2, '0')} ${suffix}`;
}

function getStatusConfig(status: AppointmentStatus) {
  const configs: Record<AppointmentStatus, { classes: string; dotColor: string; label: string }> = {
    PENDING: {
      classes: 'bg-amber-50 text-amber-700 border-amber-200/60',
      dotColor: 'bg-amber-500',
      label: 'Pending',
    },
    CONFIRMED: {
      classes: 'bg-[var(--spring-green)]/12 text-[var(--spring-olive)] border-[var(--spring-green)]/25',
      dotColor: 'bg-[var(--spring-green)]',
      label: 'Confirmed by shop',
    },
    REJECTED: {
      classes: 'bg-red-50 text-red-600 border-red-200/60',
      dotColor: 'bg-red-500',
      label: 'Rejected by shop',
    },
    CANCELLED: {
      classes: 'bg-base-200/60 text-base-content/45 border-base-300/40',
      dotColor: 'bg-base-content/30',
      label: 'Cancelled',
    },
    COMPLETED: {
      classes: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      dotColor: 'bg-emerald-500',
      label: 'Completed',
    },
    NO_SHOW: {
      classes: 'bg-red-50 text-red-500 border-red-100',
      dotColor: 'bg-red-400',
      label: 'No Show',
    },
  };
  return configs[status];
}

function cleanError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function getDaysUntil(dateString: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateString}T00:00:00`);
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

function getRelativeDay(dateString: string): string {
  const days = getDaysUntil(dateString);
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days < 7) return `In ${days} days`;
  return '';
}

/* ── Page Shell ── */

export default function AppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <div className="min-h-screen flex flex-col bg-[#fafbf9]">
        <Navbar />
        <AppointmentsContent />
        <Footer />
      </div>
    </ProtectedRoute>
  );
}

/* ── Main Content ── */

function AppointmentsContent() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Appointment | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await appointmentService.getMyAppointments(0, 20);
      if (response.success && response.data) {
        setAppointments(getAppointments(response.data));
      } else {
        setError(response.message || 'Unable to load your appointments right now.');
      }
    } catch (fetchError) {
      setError(cleanError(fetchError, 'Unable to load your appointments right now.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchAppointments);
  }, [fetchAppointments]);

  const bookedAppointments = useMemo(
    () =>
      appointments.filter(
        (appointment) =>
          appointment.status === 'PENDING' ||
          appointment.status === 'CONFIRMED' ||
          appointment.status === 'REJECTED'
      ),
    [appointments]
  );

  const appointmentHistory = useMemo(
    () =>
      appointments.filter(
        (appointment) =>
          appointment.status === 'COMPLETED' ||
          appointment.status === 'NO_SHOW' ||
          appointment.status === 'CANCELLED'
      ),
    [appointments]
  );

  const handleCancel = async () => {
    if (!cancelTarget || cancellingId) return;

    setCancellingId(cancelTarget.id);
    setError(null);

    try {
      const response = await appointmentService.cancelAppointment(cancelTarget.id);
      if (response.success && response.data) {
        setAppointments((current) =>
          current.map((appointment) =>
            appointment.id === cancelTarget.id ? response.data : appointment
          )
        );
        setCancelTarget(null);
      } else {
        setError(response.message || 'Unable to cancel this appointment.');
      }
    } catch (cancelError) {
      setError(cleanError(cancelError, 'Unable to cancel this appointment.'));
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="flex-grow">
      <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <CustomerPortalSidebar />
          <div className="flex-grow min-w-0 flex flex-col gap-8">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <div>
              <Link
                href={ROUTES.CUSTOMER_PORTAL}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70 hover:text-[var(--spring-olive)] transition-colors mb-4"
              >
                <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                Back to customer portal
              </Link>
              <h1 className="text-3xl lg:text-5xl font-[family-name:var(--font-playfair)] font-bold tracking-tight text-base-content">
                My Appointments
              </h1>
              <p className="mt-3 max-w-2xl text-sm lg:text-[15px] leading-6 text-base-content/60">
                Review your in-store styling visits, saved-item snapshots, and appointment status.
              </p>
            </div>

            <Link
              href={ROUTES.APPOINTMENT_BOOK}
              className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--spring-green)] to-[var(--spring-green-dark)] px-5 py-3 text-[12px] font-bold uppercase tracking-[0.14em] text-white shadow-md shadow-[var(--spring-green)]/20 transition-all hover:shadow-lg hover:shadow-[var(--spring-green)]/30 hover:scale-[1.02]"
            >
              <Sparkles className="h-4 w-4 transition-transform group-hover:rotate-12" />
              Book Visit
            </Link>
          </div>

          {/* Stats bar */}
          {!isLoading && !error && appointments.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="rounded-xl border border-base-200/70 bg-white px-5 py-4 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-base-content/40">Total Visits</p>
                <p className="mt-1 text-2xl font-bold text-base-content tabular-nums">{appointments.length}</p>
              </div>
              <div className="rounded-xl border border-[var(--spring-green)]/20 bg-[var(--spring-green)]/5 px-5 py-4 shadow-sm">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/60">Upcoming</p>
                <p className="mt-1 text-2xl font-bold text-[var(--spring-olive)] tabular-nums">{bookedAppointments.length}</p>
              </div>
              <div className="rounded-xl border border-base-200/70 bg-white px-5 py-4 shadow-sm hidden sm:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-base-content/40">Completed</p>
                <p className="mt-1 text-2xl font-bold text-base-content tabular-nums">
                  {appointments.filter((a) => a.status === 'COMPLETED').length}
                </p>
              </div>
            </div>
          )}

          {isLoading ? (
            <AppointmentsSkeleton />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchAppointments} />
          ) : appointments.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-6 lg:gap-8">
              {/* Main column */}
              <section className="space-y-5">
                <SectionHeader
                  eyebrow="Upcoming visits"
                  title="Booked appointments"
                  count={bookedAppointments.length}
                  icon={<CalendarCheck className="h-4 w-4" />}
                />

                {bookedAppointments.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-base-300/80 bg-white p-8 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-base-200/40 text-base-content/25">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <p className="mt-4 text-sm font-bold text-base-content/60">
                      You do not have a booked appointment right now.
                    </p>
                    <p className="mt-1 text-sm text-base-content/40">
                      Choose a time that works for you and we&apos;ll prepare your favorites.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookedAppointments.map((appointment, index) => (
                      <AppointmentCard
                        key={appointment.id}
                        appointment={appointment}
                        onCancel={() => setCancelTarget(appointment)}
                        isCancelling={cancellingId === appointment.id}
                        index={index}
                        onDismiss={() => {
                          setCancelTarget(appointment);
                          // Actually, we probably don't even need onDismiss to be separate,
                          // but since the UI shows 'Dismiss', clicking it can open the modal 
                          // or directly call handleCancel.
                          // Wait, the prompt says "There should be a dismiss button to disapear it".
                          // The easiest way is to let the cancel flow handle it.
                        }}
                      />
                    ))}
                  </div>
                )}
              </section>

              {/* Sidebar */}
              <aside className="space-y-5">
                {/* Visit notes */}
                <div className="rounded-xl border border-base-200/70 bg-white p-5 shadow-sm">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]">
                    Visit notes
                  </p>
                  <ul className="mt-3 space-y-2.5 text-sm leading-6 text-base-content/55">
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--spring-green)] shrink-0" />
                      A confirmation email is sent after booking
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--spring-green)] shrink-0" />
                      Your favorites are captured at booking time
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--spring-green)] shrink-0" />
                      The team checks stock before you arrive
                    </li>
                  </ul>
                </div>

                {/* History */}
                {appointmentHistory.length > 0 && (
                  <div className="rounded-xl border border-base-200/70 bg-white shadow-sm overflow-hidden">
                    <div className="flex items-center gap-2 border-b border-base-200/60 px-5 py-4">
                      <History className="h-3.5 w-3.5 text-base-content/35" />
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-base-content/40">
                        Appointment history
                      </p>
                      <span className="ml-auto rounded-full bg-base-200/50 px-2 py-0.5 text-[10px] font-bold text-base-content/40 tabular-nums">
                        {appointmentHistory.length}
                      </span>
                    </div>
                    <div className="divide-y divide-base-200/50">
                      {appointmentHistory.map((appointment) => (
                        <HistoryRow key={appointment.id} appointment={appointment} />
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            </div>
          )}
          </div>
        </div>
      </div>

      {cancelTarget && (
        <CancelModal
          appointment={cancelTarget}
          isCancelling={cancellingId === cancelTarget.id}
          onCancel={() => setCancelTarget(null)}
          onConfirm={handleCancel}
        />
      )}
    </main>
  );
}

/* ── Section Header ── */

function SectionHeader({
  eyebrow,
  title,
  count,
  icon,
}: {
  eyebrow: string;
  title: string;
  count: number;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <div className="flex items-center gap-1.5">
          {icon && <span className="text-[var(--spring-olive)]/60">{icon}</span>}
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70">
            {eyebrow}
          </p>
        </div>
        <h2 className="mt-1 text-xl font-bold tracking-tight text-base-content">
          {title}
        </h2>
      </div>
      <span className="rounded-full border border-[var(--spring-green)]/20 bg-[var(--spring-green)]/8 px-3 py-1 text-xs font-bold text-[var(--spring-olive)] tabular-nums">
        {count}
      </span>
    </div>
  );
}

/* ── Appointment Card ── */

function AppointmentCard({
  appointment,
  onCancel,
  isCancelling,
  index,
  onDismiss,
}: {
  appointment: Appointment;
  onCancel: () => void;
  isCancelling: boolean;
  index: number;
  onDismiss?: () => void;
}) {
  const snapshots = appointment.favoriteSnapshots ?? [];
  const statusConfig = getStatusConfig(appointment.status);
  const relativeDay = getRelativeDay(appointment.appointmentDate);

  return (
    <article
      className="rounded-xl border border-base-200/70 bg-white shadow-sm overflow-hidden transition-all duration-300 hover:shadow-md hover:border-base-200"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="p-5 lg:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex gap-4">
            {/* Date icon block */}
            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-[var(--spring-green)]/15 to-[var(--spring-green)]/5 text-[var(--spring-olive)]">
              <Calendar className="h-4 w-4 mb-0.5" strokeWidth={1.8} />
              <span className="text-[10px] font-bold uppercase tracking-[0.06em]">
                {formatShortDate(appointment.appointmentDate)}
              </span>
            </div>

            <div>
              {/* Status badge */}
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${statusConfig.classes}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dotColor}`} />
                  {statusConfig.label}
                </span>
                {relativeDay && (
                  <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--spring-olive)]/50">
                    {relativeDay}
                  </span>
                )}
              </div>

              <h3 className="mt-3 text-lg font-bold tracking-tight text-base-content">
                {formatDate(appointment.appointmentDate)}
              </h3>
              <div className="mt-2 flex flex-wrap gap-4 text-sm text-base-content/55">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[var(--spring-olive)]/40" />
                  {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[var(--spring-olive)]/40" />
                  In store
                </span>
              </div>
              {appointment.notes && (
                <p className="mt-3 max-w-2xl text-sm italic leading-6 text-base-content/45 border-l-2 border-[var(--spring-green)]/30 pl-3">
                  &quot;{appointment.notes}&quot;
                </p>
              )}
            </div>
          </div>

          {appointment.status === 'REJECTED' ? (
            <button
              type="button"
              onClick={onCancel}
              disabled={isCancelling}
              className="inline-flex items-center justify-center rounded-lg border border-red-100 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-red-500 transition-all hover:bg-red-50 hover:border-red-200 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCancelling ? (
                <>
                  <span className="loading loading-spinner loading-xs mr-1.5" />
                  Dismissing
                </>
              ) : (
                'Dismiss'
              )}
            </button>
          ) : appointment.status === 'PENDING' || appointment.status === 'CONFIRMED' ? (
            <button
              type="button"
              onClick={onCancel}
              disabled={isCancelling}
              className="inline-flex items-center justify-center rounded-lg border border-red-100 px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] text-red-500 transition-all hover:bg-red-50 hover:border-red-200 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isCancelling ? (
                <>
                  <span className="loading loading-spinner loading-xs mr-1.5" />
                  Cancelling
                </>
              ) : (
                'Cancel'
              )}
            </button>
          ) : null}
        </div>
      </div>

      {/* Favorites snapshot */}
      {snapshots.length > 0 && (
        <div className="border-t border-base-200/60 bg-gradient-to-b from-base-100/40 to-transparent px-5 py-4 lg:px-6">
          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-base-content/35">
            Favorites snapshot
            <span className="ml-2 text-base-content/25">({snapshots.length})</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {snapshots.slice(0, 4).map((snapshot) => (
              <div
                key={snapshot.id}
                className="flex items-center gap-3 rounded-lg border border-base-200/60 bg-white px-3 py-2.5 transition-colors hover:border-base-200"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--spring-green)]/8 text-[var(--spring-olive)]/50">
                  <PackageCheck className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-base-content">
                    {snapshot.productName}
                  </p>
                  <p className="mt-0.5 text-[11px] text-base-content/40">
                    {[snapshot.sku, snapshot.size, snapshot.color].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {snapshots.length > 4 && (
            <p className="mt-2.5 text-[11px] font-semibold text-base-content/35 text-center">
              +{snapshots.length - 4} more item{snapshots.length - 4 === 1 ? '' : 's'}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

/* ── History Row ── */

function HistoryRow({ appointment }: { appointment: Appointment }) {
  const statusConfig = getStatusConfig(appointment.status);

  return (
    <div className="px-5 py-4 transition-colors hover:bg-base-100/30">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-base-content/70">
            {formatDate(appointment.appointmentDate)}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-base-content/40">
            <Clock className="h-3 w-3" />
            {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
          </p>
        </div>
        <span className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] ${statusConfig.classes}`}>
          <span className={`h-1 w-1 rounded-full ${statusConfig.dotColor}`} />
          {statusConfig.label}
        </span>
      </div>
    </div>
  );
}

/* ── Empty State ── */

function EmptyState() {
  return (
    <div className="rounded-xl border border-dashed border-base-300/80 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-[var(--spring-green)]/15 to-[var(--spring-green)]/5 text-[var(--spring-olive)]">
        <CalendarCheck className="h-8 w-8" strokeWidth={1.4} />
      </div>
      <h2 className="mt-6 text-2xl font-bold tracking-tight text-base-content">
        No appointments yet
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-base-content/50">
        Book an in-store visit and your saved favorites will be prepared for a personalized styling session.
      </p>
      <Link
        href={ROUTES.APPOINTMENT_BOOK}
        className="mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[var(--spring-green)] to-[var(--spring-green-dark)] px-6 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-white shadow-md shadow-[var(--spring-green)]/20 transition-all hover:shadow-lg hover:shadow-[var(--spring-green)]/30 hover:scale-[1.02]"
      >
        <Sparkles className="h-4 w-4" />
        Book Your First Visit
      </Link>
    </div>
  );
}

/* ── Error State ── */

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-xl border border-red-100 bg-gradient-to-r from-red-50 to-red-50/50 p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-500">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-red-700">Unable to load appointments</p>
            <p className="mt-1 text-sm text-red-600/75">{message}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-red-600 shadow-sm border border-red-100 transition-all hover:bg-red-50 hover:shadow-md"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

/* ── Skeleton ── */

function AppointmentsSkeleton() {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-6 lg:gap-8">
      <div className="space-y-4">
        {[1, 2].map((item) => (
          <div
            key={item}
            className="rounded-xl border border-base-200/70 bg-white p-6 shadow-sm animate-pulse"
            style={{ animationDelay: `${item * 120}ms` }}
          >
            <div className="flex gap-4">
              <div className="h-14 w-14 rounded-xl bg-base-200/50" />
              <div className="flex-1 space-y-3">
                <div className="h-4 w-20 rounded-full bg-base-200/60" />
                <div className="h-5 w-2/3 rounded-md bg-base-200/60" />
                <div className="flex gap-4">
                  <div className="h-4 w-32 rounded-md bg-base-200/40" />
                  <div className="h-4 w-16 rounded-md bg-base-200/40" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-4">
        <div className="h-44 rounded-xl border border-base-200/70 bg-white animate-pulse" />
        <div className="h-28 rounded-xl border border-base-200/70 bg-white animate-pulse" style={{ animationDelay: '200ms' }} />
      </div>
    </div>
  );
}

/* ── Cancel Modal ── */

function CancelModal({
  appointment,
  isCancelling,
  onCancel,
  onConfirm,
}: {
  appointment: Appointment;
  isCancelling: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/35 px-4 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]">
      <div className="w-full max-w-md rounded-xl border border-base-200 bg-white p-6 shadow-2xl animate-[fadeSlideUp_0.25s_ease-out]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-red-500">
              Cancel appointment
            </p>
            <h2 className="mt-2 text-xl font-bold tracking-tight text-base-content">
              {appointment.status === 'REJECTED' ? 'Dismiss this rejected visit?' : 'Release this visit time?'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isCancelling}
            className="rounded-full p-1.5 text-base-content/40 transition-all hover:bg-base-200 hover:text-base-content hover:rotate-90"
            aria-label="Close cancel confirmation"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Appointment being cancelled */}
        <div className="mt-4 rounded-lg border border-red-100 bg-red-50/50 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-500">
              <Calendar className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-sm font-bold text-base-content">
                {formatDate(appointment.appointmentDate)}
              </p>
              <p className="mt-0.5 text-xs text-base-content/50">
                {formatTime(appointment.startTime)} – {formatTime(appointment.endTime)}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-4 text-sm leading-6 text-base-content/50">
          {appointment.status === 'REJECTED' 
            ? 'This appointment will be marked as cancelled and moved to your history.' 
            : 'This appointment will be marked as cancelled and the time slot released for others.'}
        </p>

        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isCancelling}
            className="rounded-lg border border-base-200 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-base-content/60 transition-all hover:bg-base-100 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-60"
          >
            {appointment.status === 'REJECTED' ? 'Keep' : 'Keep Visit'}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isCancelling}
            className="rounded-lg bg-red-500 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white transition-all hover:bg-red-600 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCancelling ? (
              <>
                <span className="loading loading-spinner loading-xs mr-1.5" />
                {appointment.status === 'REJECTED' ? 'Dismissing...' : 'Cancelling...'}
              </>
            ) : (
              appointment.status === 'REJECTED' ? 'Confirm Dismiss' : 'Confirm Cancel'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
