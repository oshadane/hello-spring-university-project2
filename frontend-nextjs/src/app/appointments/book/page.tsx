'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CalendarCheck,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  MapPin,
  NotebookPen,
  Sparkles,
  Users,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { appointmentService } from '@/services/appointmentService';
import { AvailableSlot } from '@/types/appointment';
import { ROUTES } from '@/constants/routes';

/* ── Helpers ── */

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseDateKey(value: string): Date {
  const [year = '0', month = '1', day = '1'] = value.split('-');
  return new Date(Number(year), Number(month) - 1, Number(day));
}

function isDateTimeBeforeNow(dateKey: string, time: string): boolean {
  const date = parseDateKey(dateKey);
  const [hours = '0', minutes = '0'] = time.split(':');
  date.setHours(Number(hours), Number(minutes), 0, 0);
  return date < new Date();
}

function formatMonth(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function formatShortDate(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(time: string): string {
  const [hours = '0', minutes = '00'] = time.split(':');
  const hour = Number(hours);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes.padStart(2, '0')} ${suffix}`;
}

function getRemainingCapacity(slot: AvailableSlot): number {
  if (typeof slot.remainingCapacity === 'number') {
    return slot.remainingCapacity;
  }
  return Math.max(0, slot.capacity - slot.bookedCount);
}

function isSlotActive(slot: AvailableSlot): boolean {
  return slot.isActive ?? slot.active ?? true;
}

function cleanError(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/* ── Stepper Steps ── */
const STEPS = [
  { id: 'date', label: 'Pick Date', icon: Calendar },
  { id: 'time', label: 'Choose Time', icon: Clock },
  { id: 'confirm', label: 'Confirm', icon: CheckCircle },
] as const;

/* ── Page Shell ── */

export default function BookAppointmentPage() {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <div className="min-h-screen flex flex-col bg-[#fafbf9]">
        <Navbar />
        <BookAppointmentContent />
        <Footer />
      </div>
    </ProtectedRoute>
  );
}

/* ── Main Content ── */

function BookAppointmentContent() {
  const todayKey = toDateKey(new Date());
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [visibleMonth, setVisibleMonth] = useState(() => parseDateKey(todayKey));
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedStartTime, setSelectedStartTime] = useState<string | null>(null);
  const [selectedEndTime, setSelectedEndTime] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [isLoadingSlots, setIsLoadingSlots] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [activeStep, setActiveStep] = useState(0);

  const selectedSlot = useMemo(
    () => slots.find((slot) => slot.id === selectedSlotId) ?? null,
    [selectedSlotId, slots]
  );

  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const leadingBlanks = firstDay.getDay();
    const cells: Array<{ key: string; day?: number; dateKey?: string }> = [];

    for (let index = 0; index < leadingBlanks; index += 1) {
      cells.push({ key: `blank-${index}` });
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(year, month, day);
      cells.push({ key: toDateKey(date), day, dateKey: toDateKey(date) });
    }

    return cells;
  }, [visibleMonth]);

  const availableSlots = useMemo(
    () =>
      slots
        .filter((slot) => isSlotActive(slot) && getRemainingCapacity(slot) > 0)
        .sort((left, right) => left.startTime.localeCompare(right.startTime)),
    [slots]
  );

  const availableChunks = useMemo(() => {
    const chunks: Array<{ parentSlotId: string; startTime: string; endTime: string; capacity: number; isLow: boolean }> = [];
    availableSlots.forEach(slot => {
      const [h, m] = slot.startTime.split(':').map(Number);
      const [endH, endM] = slot.endTime.split(':').map(Number);
      const startTotal = h * 60 + m;
      const endTotal = endH * 60 + endM;

      for (let current = startTotal; current + 30 <= endTotal; current += 30) {
        const startHour = Math.floor(current / 60);
        const startMin = current % 60;
        const endHour = Math.floor((current + 30) / 60);
        const endMin = (current + 30) % 60;
        const chunkStartTime = `${pad(startHour)}:${pad(startMin)}:00`;

        if (isDateTimeBeforeNow(selectedDate, chunkStartTime)) {
          continue;
        }
        
        chunks.push({
          parentSlotId: slot.id,
          startTime: chunkStartTime,
          endTime: `${pad(endHour)}:${pad(endMin)}:00`,
          capacity: getRemainingCapacity(slot),
          isLow: getRemainingCapacity(slot) <= 2
        });
      }
    });
    return chunks;
  }, [availableSlots, selectedDate]);

  const fetchSlots = useCallback(async () => {
    setIsLoadingSlots(true);
    setError(null);
    setSuccessMessage(null);
    setSelectedSlotId(null);
    setSelectedStartTime(null);
    setSelectedEndTime(null);

    try {
      const response = await appointmentService.getAvailableSlots({ date: selectedDate });
      if (response.success) {
        setSlots(response.data ?? []);
      } else {
        setSlots([]);
        setError(response.message || 'Unable to load available appointment times.');
      }
    } catch (slotError) {
      setSlots([]);
      setError(cleanError(slotError, 'Unable to load available appointment times.'));
    } finally {
      setIsLoadingSlots(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    void Promise.resolve().then(fetchSlots);
  }, [fetchSlots]);

  const handleSelectDate = (dateKey: string) => {
    if (dateKey < todayKey) return;
    setSelectedDate(dateKey);
    setActiveStep(1);
  };

  const handleMonthChange = (direction: -1 | 1) => {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + direction, 1));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedSlot || !selectedStartTime || !selectedEndTime) {
      setError('Please select an available time before confirming your booking.');
      return;
    }

    setIsBooking(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await appointmentService.bookAppointment({
        appointmentSlotId: selectedSlot.id,
        startTime: selectedStartTime,
        endTime: selectedEndTime,
        notes: notes.trim() || undefined,
      });

      if (response.success) {
        setSuccessMessage('Booking placed');
        setSelectedSlotId(null);
        setSelectedStartTime(null);
        setSelectedEndTime(null);
        setActiveStep(0);
        await fetchSlots();
      } else {
        setError(response.message || 'Unable to book this appointment.');
      }
    } catch (bookingError) {
      setError(cleanError(bookingError, 'Unable to book this appointment.'));
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <main className="flex-grow">
      <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-8 lg:py-12">
        {/* Back link */}
        <Link
          href={ROUTES.APPOINTMENTS}
          className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70 hover:text-[var(--spring-olive)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          My Appointments
        </Link>

        {/* Header */}
        <div className="mt-4 max-w-2xl">
          <h1 className="text-3xl lg:text-5xl font-[family-name:var(--font-playfair)] font-bold tracking-tight text-base-content">
            Book Your Visit
          </h1>
          <p className="mt-3 text-sm lg:text-[15px] leading-6 text-base-content/60">
            Select a date and time for your personalized in-store styling experience. We&apos;ll prepare your favorites beforehand.
          </p>
        </div>

        {/* Stepper */}
        <div className="mt-8 mb-10">
          <div className="flex items-center gap-0 max-w-lg">
            {STEPS.map((step, index) => {
              const StepIcon = step.icon;
              const isCompleted = index < activeStep;
              const isCurrent = index === activeStep;

              return (
                <React.Fragment key={step.id}>
                  <button
                    type="button"
                    onClick={() => {
                      if (index <= activeStep) setActiveStep(index);
                    }}
                    disabled={index > activeStep}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.1em] transition-all duration-300 ${
                      isCurrent
                        ? 'bg-[var(--spring-green)] text-white shadow-md shadow-[var(--spring-green)]/25'
                        : isCompleted
                          ? 'bg-[var(--spring-green)]/15 text-[var(--spring-olive)] cursor-pointer hover:bg-[var(--spring-green)]/25'
                          : 'bg-base-200/50 text-base-content/30 cursor-not-allowed'
                    }`}
                  >
                    <StepIcon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{step.label}</span>
                    <span className="sm:hidden">{index + 1}</span>
                  </button>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`flex-1 h-[2px] mx-1 rounded-full transition-colors duration-500 ${
                        isCompleted ? 'bg-[var(--spring-green)]' : 'bg-base-200/70'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Success Banner */}
        {successMessage && (
          <div className="mb-8 rounded-xl border border-[var(--spring-green)]/30 bg-gradient-to-r from-[var(--spring-green)]/10 to-[var(--spring-green)]/5 px-6 py-5 shadow-sm animate-[fadeSlideUp_0.4s_ease-out]">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--spring-green)]/20">
                <CalendarCheck className="h-5 w-5 text-[var(--spring-olive)]" />
              </div>
              <div>
                <p className="text-base font-bold text-[var(--spring-olive)]">{successMessage}</p>
                <p className="mt-1 text-sm text-[var(--spring-olive)]/70">
                  Your booking is pending shop confirmation. You&apos;ll be notified once it&apos;s confirmed.
                </p>
                <Link
                  href={ROUTES.APPOINTMENTS}
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--spring-olive)] hover:underline"
                >
                  View my appointments
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-8 lg:gap-10"
        >
          {/* Left Column — Steps */}
          <div className="space-y-6">
            {/* Step 1: Calendar */}
            <section
              className={`rounded-xl border bg-white shadow-sm overflow-hidden transition-all duration-300 ${
                activeStep === 0
                  ? 'border-[var(--spring-green)]/40 ring-1 ring-[var(--spring-green)]/10'
                  : 'border-base-200/80 opacity-80'
              }`}
            >
              <div className="flex items-center justify-between px-5 py-4 lg:px-7 lg:py-5 border-b border-base-200/60">
                <div className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                    activeStep === 0 ? 'bg-[var(--spring-green)]/15 text-[var(--spring-olive)]' : 'bg-base-200/50 text-base-content/40'
                  }`}>
                    <Calendar className="h-4.5 w-4.5" strokeWidth={1.8} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold tracking-tight text-base-content">
                      Select Date
                    </h2>
                    <p className="text-xs text-base-content/45 mt-0.5">
                      {selectedDate !== todayKey
                        ? formatShortDate(selectedDate)
                        : 'Choose your preferred visit day'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMonthChange(-1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-base-content/50 transition-all hover:bg-base-100 hover:text-base-content hover:scale-110"
                    aria-label="Previous month"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMonthChange(1)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-base-content/50 transition-all hover:bg-base-100 hover:text-base-content hover:scale-110"
                    aria-label="Next month"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="px-5 py-5 lg:px-7 lg:py-6">
                <p className="text-center text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--spring-olive)]/80">
                  {formatMonth(visibleMonth)}
                </p>

                <div className="mt-4 grid grid-cols-7 gap-y-1 text-center">
                  {WEEKDAYS.map((day) => (
                    <div
                      key={day}
                      className="py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-base-content/45"
                    >
                      {day}
                    </div>
                  ))}

                  {calendarDays.map((cell) => {
                    const isSelected = cell.dateKey === selectedDate;
                    const isToday = cell.dateKey === todayKey;
                    const isPast = Boolean(cell.dateKey && cell.dateKey < todayKey);

                    return (
                      <div key={cell.key} className="flex justify-center py-0.5">
                        {cell.day ? (
                          <button
                            type="button"
                            onClick={() => cell.dateKey && handleSelectDate(cell.dateKey)}
                            disabled={isPast}
                            className={`relative flex h-10 w-10 items-center justify-center rounded-full text-sm transition-all duration-200 ${
                              isSelected
                                ? 'bg-[var(--spring-green)] text-white font-bold shadow-md shadow-[var(--spring-green)]/30 scale-110'
                                : isPast
                                  ? 'text-base-content/15 cursor-not-allowed'
                                  : isToday
                                    ? 'text-[var(--spring-olive)] font-bold ring-2 ring-[var(--spring-green)]/40 hover:bg-[var(--spring-green)]/12'
                                    : 'text-base-content/65 hover:bg-[var(--spring-green)]/10 hover:text-[var(--spring-olive)] hover:scale-105'
                            }`}
                          >
                            {cell.day}
                            {isToday && !isSelected && (
                              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-[var(--spring-green)]" />
                            )}
                          </button>
                        ) : (
                          <span className="h-10 w-10" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Step 2: Time Slots */}
            <section
              className={`rounded-xl border bg-white shadow-sm overflow-hidden transition-all duration-300 ${
                activeStep === 1
                  ? 'border-[var(--spring-green)]/40 ring-1 ring-[var(--spring-green)]/10'
                  : activeStep > 1
                    ? 'border-base-200/80 opacity-80'
                    : 'border-base-200/60 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between px-5 py-4 lg:px-7 lg:py-5 border-b border-base-200/60">
                <div className="flex items-center gap-3">
                  <div className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                    activeStep === 1 ? 'bg-[var(--spring-green)]/15 text-[var(--spring-olive)]' : 'bg-base-200/50 text-base-content/40'
                  }`}>
                    <Clock className="h-4.5 w-4.5" strokeWidth={1.8} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold tracking-tight text-base-content">
                      Available Times
                    </h2>
                    <p className="text-xs text-base-content/45 mt-0.5">
                      {selectedStartTime && selectedEndTime
                        ? `${formatTime(selectedStartTime)} – ${formatTime(selectedEndTime)}`
                        : `${availableChunks.length} time slot${availableChunks.length === 1 ? '' : 's'} open`}
                    </p>
                  </div>
                </div>
                {selectedStartTime && (
                  <span className="rounded-full bg-[var(--spring-green)]/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--spring-olive)]">
                    Selected
                  </span>
                )}
              </div>

              <div className="px-5 py-5 lg:px-7 lg:py-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {isLoadingSlots ? (
                    <SlotSkeleton />
                  ) : availableChunks.length === 0 ? (
                    <div className="sm:col-span-2 rounded-xl border border-dashed border-base-300/80 bg-base-100/30 p-8 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-base-200/50 text-base-content/25">
                        <Calendar className="h-6 w-6" />
                      </div>
                      <p className="mt-4 text-sm font-bold text-base-content/60">
                        No open times for this date
                      </p>
                      <p className="mt-1 text-xs text-base-content/40">
                        Try selecting another day on the calendar above.
                      </p>
                    </div>
                  ) : (
                    availableChunks.map((chunk) => {
                      const isSelected = chunk.parentSlotId === selectedSlotId && chunk.startTime === selectedStartTime;
                      const capacity = chunk.capacity;
                      const isLow = chunk.isLow;
                      const key = `${chunk.parentSlotId}-${chunk.startTime}`;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setSelectedSlotId(chunk.parentSlotId);
                            setSelectedStartTime(chunk.startTime);
                            setSelectedEndTime(chunk.endTime);
                            setActiveStep(2);
                          }}
                          className={`group relative rounded-xl border px-4 py-4 text-left transition-all duration-200 ${
                            isSelected
                              ? 'border-[var(--spring-green)] bg-gradient-to-br from-[var(--spring-green)] to-[var(--spring-green-dark)] text-white shadow-lg shadow-[var(--spring-green)]/20 scale-[1.02]'
                              : 'border-base-200/80 bg-white hover:border-[var(--spring-green)]/50 hover:shadow-md hover:shadow-[var(--spring-green)]/8 hover:scale-[1.01]'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`text-[15px] font-bold ${isSelected ? 'text-white' : 'text-base-content'}`}>
                              {formatTime(chunk.startTime)}
                            </span>
                            {isSelected && (
                              <CheckCircle className="h-4.5 w-4.5 text-white/90" />
                            )}
                          </div>
                          <p className={`mt-1 text-xs ${isSelected ? 'text-white/70' : 'text-base-content/45'}`}>
                            {formatTime(chunk.startTime)} – {formatTime(chunk.endTime)}
                          </p>
                          <div className="mt-2.5 flex items-center gap-1.5">
                            <Users className={`h-3 w-3 ${isSelected ? 'text-white/60' : isLow ? 'text-amber-500' : 'text-base-content/30'}`} />
                            <span className={`text-[10px] font-bold uppercase tracking-[0.1em] ${
                              isSelected
                                ? 'text-white/65'
                                : isLow
                                  ? 'text-amber-600'
                                  : 'text-base-content/35'
                            }`}>
                              {capacity} spot{capacity === 1 ? '' : 's'} left
                              {isLow && !isSelected && ' · Filling fast'}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </section>

            {/* Step 3: Notes & Confirm */}
            <section
              className={`rounded-xl border bg-white shadow-sm overflow-hidden transition-all duration-300 ${
                activeStep === 2
                  ? 'border-[var(--spring-green)]/40 ring-1 ring-[var(--spring-green)]/10'
                  : 'border-base-200/60 opacity-50'
              }`}
            >
              <div className="flex items-center gap-3 px-5 py-4 lg:px-7 lg:py-5 border-b border-base-200/60">
                <div className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                  activeStep === 2 ? 'bg-[var(--spring-green)]/15 text-[var(--spring-olive)]' : 'bg-base-200/50 text-base-content/40'
                }`}>
                  <NotebookPen className="h-4.5 w-4.5" strokeWidth={1.8} />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-base-content">
                    Notes & Confirmation
                  </h2>
                  <p className="text-xs text-base-content/45 mt-0.5">
                    Share preferences and confirm your visit
                  </p>
                </div>
              </div>

              <div className="px-5 py-5 lg:px-7 lg:py-6">
                <label
                  htmlFor="appointment-notes"
                  className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-base-content/50"
                >
                  <NotebookPen className="h-3.5 w-3.5" />
                  Notes for your stylist
                  <span className="text-[10px] font-normal normal-case tracking-normal text-base-content/35">(optional)</span>
                </label>
                <textarea
                  id="appointment-notes"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  maxLength={1000}
                  rows={3}
                  placeholder="Share sizes, pieces, or styles you want to explore..."
                  className="mt-3 w-full resize-none rounded-xl border border-base-200 bg-base-100/30 px-4 py-3 text-sm text-base-content outline-none transition-all placeholder:text-base-content/30 focus:border-[var(--spring-green)] focus:bg-white focus:ring-2 focus:ring-[var(--spring-green)]/15 focus:shadow-sm"
                />
                <p className="mt-1.5 text-right text-[10px] text-base-content/30 tabular-nums">
                  {notes.length}/1000
                </p>

                {/* Error */}
                {error && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600 animate-[fadeSlideUp_0.3s_ease-out]">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={!selectedSlot || isBooking || isLoadingSlots}
                  className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-[var(--spring-green)] to-[var(--spring-green-dark)] px-5 py-3.5 text-[12px] font-bold uppercase tracking-[0.14em] text-white shadow-md shadow-[var(--spring-green)]/20 transition-all hover:shadow-lg hover:shadow-[var(--spring-green)]/30 hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:hover:scale-100"
                >
                  {isBooking ? (
                    <>
                      <span className="loading loading-spinner loading-xs" />
                      Confirming...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Confirm Booking
                    </>
                  )}
                </button>

                <div className="mt-4 flex items-start gap-2 text-xs leading-5 text-base-content/45">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--spring-olive)]/50" />
                  <p>
                    A booking confirmation will be sent by email. Your saved favorites are captured at booking time.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column — Summary Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Booking Summary Card */}
            <div className="rounded-xl border border-base-200/70 bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-base-200/60 bg-gradient-to-r from-[var(--spring-green)]/5 to-transparent">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]">
                  Booking Summary
                </p>
              </div>
              <div className="px-5 py-5 space-y-4">
                {/* Date */}
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--spring-green)]/10 text-[var(--spring-olive)]">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-base-content/40">Date</p>
                    <p className="mt-0.5 text-sm font-semibold text-base-content">
                      {formatShortDate(selectedDate)}
                    </p>
                  </div>
                </div>

                {/* Time */}
                <div className="flex items-start gap-3">
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    selectedSlot ? 'bg-[var(--spring-green)]/10 text-[var(--spring-olive)]' : 'bg-base-200/40 text-base-content/25'
                  }`}>
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-base-content/40">Time</p>
                    <p className={`mt-0.5 text-sm font-semibold ${selectedStartTime ? 'text-base-content' : 'text-base-content/30'}`}>
                      {selectedStartTime && selectedEndTime
                        ? `${formatTime(selectedStartTime)} – ${formatTime(selectedEndTime)}`
                        : 'Not selected yet'}
                    </p>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--spring-green)]/10 text-[var(--spring-olive)]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-base-content/40">Location</p>
                    <p className="mt-0.5 text-sm font-semibold text-base-content">In Store Visit</p>
                  </div>
                </div>

                {/* Notes preview */}
                {notes.trim() && (
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--spring-green)]/10 text-[var(--spring-olive)]">
                      <NotebookPen className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-base-content/40">Notes</p>
                      <p className="mt-0.5 text-sm text-base-content/60 italic line-clamp-3">
                        &quot;{notes.trim()}&quot;
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Readiness indicator */}
              <div className="px-5 py-3 border-t border-base-200/60 bg-base-100/30">
                <div className="flex items-center gap-2">
                  <div className={`h-2 w-2 rounded-full transition-colors ${
                    selectedStartTime ? 'bg-emerald-500 animate-pulse' : 'bg-base-300'
                  }`} />
                  <span className="text-[11px] font-semibold text-base-content/50">
                    {selectedStartTime ? 'Ready to confirm' : 'Select date & time to continue'}
                  </span>
                </div>
              </div>
            </div>

            {/* Tips card */}
            <div className="rounded-xl border border-base-200/70 bg-white p-5 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]">
                Visit tips
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-6 text-base-content/55">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--spring-green)] shrink-0" />
                  Arrive 5 minutes early for the best experience
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--spring-green)] shrink-0" />
                  Your favorites will be prepared before your arrival
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[var(--spring-green)] shrink-0" />
                  Free cancellation up to 2 hours before the visit
                </li>
              </ul>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}

/* ── Skeleton ── */

function SlotSkeleton() {
  return (
    <>
      {[1, 2, 3, 4, 5, 6].map((item) => (
        <div
          key={item}
          className="h-[88px] rounded-xl border border-base-200/60 bg-white animate-pulse"
          style={{ animationDelay: `${item * 80}ms` }}
        >
          <div className="px-4 py-4 space-y-2.5">
            <div className="h-4 w-20 rounded-md bg-base-200/70" />
            <div className="h-3 w-28 rounded-md bg-base-200/50" />
            <div className="h-2.5 w-16 rounded-md bg-base-200/40" />
          </div>
        </div>
      ))}
    </>
  );
}
