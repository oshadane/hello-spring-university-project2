'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Plus,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  CalendarCheck,
  Activity,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { adminAppointmentService } from '@/services/adminAppointmentService';
import { AdminAppointment, AppointmentStatus, AvailableSlot } from '@/types/appointment';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export default function AdminAppointmentsPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER']}>
      <AdminLayout>
        <AdminAppointmentsContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}

function AdminAppointmentsContent() {
  const [activeTab, setActiveTab] = useState<'slots' | 'bookings'>('slots');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#2f352d]">Appointment Management</h1>
          <p className="text-sm text-[#6e7569]">Manage available slots and view customer bookings.</p>
        </div>
      </div>

      <div className="border-b border-[#deded5]">
        <nav className="-mb-px flex gap-6" aria-label="Tabs">
          <button
            onClick={() => setActiveTab('slots')}
            className={`whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium transition-colors ${
              activeTab === 'slots'
                ? 'border-[var(--spring-green)] text-[var(--spring-olive)]'
                : 'border-transparent text-[#6e7569] hover:border-[#deded5] hover:text-[#2f352d]'
            }`}
          >
            Available Slots
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium transition-colors ${
              activeTab === 'bookings'
                ? 'border-[var(--spring-green)] text-[var(--spring-olive)]'
                : 'border-transparent text-[#6e7569] hover:border-[#deded5] hover:text-[#2f352d]'
            }`}
          >
            Booked Appointments
          </button>
        </nav>
      </div>

      {activeTab === 'slots' ? <SlotsTab /> : <BookingsTab />}
    </div>
  );
}

function SlotsTab() {
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form State
  const [slotDate, setSlotDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [capacity, setCapacity] = useState<number | ''>('');

  const [selectedDate, setSelectedDate] = useState<string>('');
  const todayKey = toDateKey(new Date());

  const fetchSlots = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminAppointmentService.getAvailableSlots({ date: selectedDate });
      if (res.success) {
        setSlots(res.data ?? []);
      } else {
        setError(res.message || 'Failed to load slots');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load slots');
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    void Promise.resolve().then(fetchSlots);
  }, [fetchSlots]);

  // Summaries
  const summary = useMemo(() => {
    let availableToday = 0;
    let upcoming = 0;
    let totalCapacity = 0;
    let bookedCount = 0;

    slots.forEach(slot => {
      totalCapacity += slot.capacity;
      bookedCount += slot.bookedCount;
      const remaining = slot.remainingCapacity ?? Math.max(0, slot.capacity - slot.bookedCount);
      
      if (slot.slotDate === todayKey && remaining > 0 && (slot.isActive ?? slot.active !== false)) {
        availableToday++;
      }
      if (slot.slotDate >= todayKey) {
        upcoming++;
      }
    });

    return { availableToday, upcoming, totalCapacity, bookedCount };
  }, [slots, todayKey]);

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!slotDate || !startTime || !endTime || !capacity) {
      setFormError('All fields are required.');
      return;
    }
    if (Number(capacity) <= 0) {
      setFormError('Capacity must be greater than 0.');
      return;
    }
    if (endTime <= startTime) {
      setFormError('End time must be after start time.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await adminAppointmentService.createAppointmentSlot({
        slotDate,
        startTime: startTime.length === 5 ? `${startTime}:00` : startTime,
        endTime: endTime.length === 5 ? `${endTime}:00` : endTime,
        capacity: Number(capacity),
      });

      if (res.success) {
        setIsModalOpen(false);
        setSlotDate('');
        setStartTime('');
        setEndTime('');
        setCapacity('');
        void fetchSlots();
      } else {
        setFormError(res.message || 'Failed to create slot.');
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create slot.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTime = (time: string) => {
    const [h, m] = time.split(':');
    const hour = parseInt(h, 10);
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${m} ${suffix}`;
  };

  const formatDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-');
    return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-end">
        <input
          type="date"
          value={selectedDate}
          min={todayKey}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="w-full sm:w-auto h-10 px-3 rounded-lg border border-[#deded5] bg-white text-sm text-[#30352e] outline-none focus:border-[var(--spring-green)] focus:ring-2 focus:ring-[var(--spring-green)]/15"
        />
        <button
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto flex justify-center items-center gap-2 bg-[var(--spring-olive)] text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#3f473c] transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create Slot
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard title="Available Today" value={summary.availableToday.toString()} icon={CalendarCheck} />
        <SummaryCard 
          title="Upcoming Slots" 
          value={summary.upcoming.toString()} 
          icon={Calendar} 
          onClick={() => setSelectedDate('')}
          className="cursor-pointer hover:border-[#b1b7a7] transition-colors"
        />
        <SummaryCard title="Total Capacity" value={summary.totalCapacity.toString()} icon={Users} />
        <SummaryCard title="Booked Appointments" value={summary.bookedCount.toString()} icon={Activity} />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-[#deded5] overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-[#deded5]">
          <h2 className="text-base font-bold text-[#2f352d]">Upcoming Slots</h2>
        </div>
        <div className="overflow-x-auto">
          {isLoading ? (
             <div className="p-8 text-center text-[#6e7569]">Loading slots...</div>
          ) : error ? (
            <div className="p-8 text-center text-red-600">{error}</div>
          ) : slots.length === 0 ? (
            <div className="p-12 text-center">
              <Calendar className="h-12 w-12 text-[#b5bbae] mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-[#2f352d]">No slots available</h3>
              <p className="text-[#6e7569] text-sm mt-1">Create your first appointment slot to get started.</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="text-xs text-[#596052] uppercase bg-[#f6f5ef]">
                <tr>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Time</th>
                  <th className="px-5 py-3 font-semibold">Capacity</th>
                  <th className="px-5 py-3 font-semibold">Booked</th>
                  <th className="px-5 py-3 font-semibold">Remaining</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#deded5]">
                {slots.map(slot => {
                  const remaining = slot.remainingCapacity ?? Math.max(0, slot.capacity - slot.bookedCount);
                  const isActive = slot.isActive ?? slot.active !== false;
                  
                  return (
                    <tr key={slot.id} className="hover:bg-[#fcfbf9] transition-colors text-[#30352e]">
                      <td className="px-5 py-4 font-medium">{formatDate(slot.slotDate)}</td>
                      <td className="px-5 py-4">
                        {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                      </td>
                      <td className="px-5 py-4">{slot.capacity}</td>
                      <td className="px-5 py-4">{slot.bookedCount}</td>
                      <td className="px-5 py-4">{remaining}</td>
                      <td className="px-5 py-4">
                        {!isActive ? (
                           <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-base-200 text-base-content/60">
                             <XCircle className="h-3.5 w-3.5" />
                             Inactive
                           </span>
                        ) : remaining === 0 ? (
                           <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-100 text-amber-800">
                             <AlertCircle className="h-3.5 w-3.5" />
                             Full
                           </span>
                        ) : (
                           <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-[#e8ecdF] text-[#4a5445]">
                             <CheckCircle className="h-3.5 w-3.5" />
                             Available
                           </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-[fadeSlideUp_0.2s_ease-out]">
            <div className="px-6 py-4 border-b border-[#deded5] flex justify-between items-center">
              <h3 className="text-lg font-bold text-[#2f352d]">Create Appointment Slot</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-[#8e9687] hover:text-[#2f352d] transition-colors"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateSlot} className="p-6">
              {formError && (
                <div className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#596052] mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    value={slotDate}
                    min={todayKey}
                    onChange={e => setSlotDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#deded5] bg-white text-sm text-[#30352e] outline-none focus:border-[var(--spring-green)] focus:ring-2 focus:ring-[var(--spring-green)]/15"
                    required
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#596052] mb-1.5">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={e => setStartTime(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#deded5] bg-white text-sm text-[#30352e] outline-none focus:border-[var(--spring-green)] focus:ring-2 focus:ring-[var(--spring-green)]/15"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#596052] mb-1.5">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={e => setEndTime(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-[#deded5] bg-white text-sm text-[#30352e] outline-none focus:border-[var(--spring-green)] focus:ring-2 focus:ring-[var(--spring-green)]/15"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#596052] mb-1.5">
                    Capacity
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={capacity}
                    onChange={e => setCapacity(e.target.value ? Number(e.target.value) : '')}
                    className="w-full h-10 px-3 rounded-lg border border-[#deded5] bg-white text-sm text-[#30352e] outline-none focus:border-[var(--spring-green)] focus:ring-2 focus:ring-[var(--spring-green)]/15"
                    placeholder="e.g. 5"
                    required
                  />
                </div>
              </div>

              <div className="mt-8 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 h-10 rounded-lg border border-[#deded5] bg-white text-[#596052] text-sm font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 h-10 rounded-lg bg-[var(--spring-olive)] text-white text-sm font-semibold hover:bg-[#3f473c] transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Slot'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ 
  title, 
  value, 
  icon: Icon,
  onClick,
  className
}: { 
  title: string; 
  value: string; 
  icon: React.ElementType;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <div 
      onClick={onClick}
      className={`bg-white rounded-xl p-5 border border-[#deded5] shadow-sm flex items-start gap-4 ${className || ''}`}
    >
      <div className="bg-[#e8ecdF] text-[var(--spring-olive)] p-3 rounded-lg">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#6e7569]">{title}</p>
        <p className="text-2xl font-bold text-[#2f352d] mt-1">{value}</p>
      </div>
    </div>
  );
}

function BookingsTab() {
  const [appointments, setAppointments] = useState<AdminAppointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAppointments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminAppointmentService.getAllAppointments(0, 50);
      if (res.success) {
        setAppointments(res.data?.content ?? []);
      } else {
        setError(res.message || 'Failed to load appointments');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load appointments');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchAppointments);
  }, [fetchAppointments]);

  const handleStatusUpdate = async (id: string, status: AppointmentStatus) => {
    try {
      const res = await adminAppointmentService.updateAppointmentStatus(id, { status });
      if (res.success) {
        void fetchAppointments();
      } else {
        alert(res.message || 'Failed to update status');
      }
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update status');
    }
  };

  const formatDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-');
    return new Date(Number(y), Number(m) - 1, Number(d)).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const formatTime = (time: string) => {
    const [h, m] = time.split(':');
    const hour = parseInt(h, 10);
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${m} ${suffix}`;
  };

  return (
    <div className="bg-white rounded-xl border border-[#deded5] overflow-hidden shadow-sm">
      <div className="px-5 py-4 border-b border-[#deded5]">
        <h2 className="text-base font-bold text-[#2f352d]">Customer Bookings</h2>
      </div>
      <div className="overflow-x-auto">
        {isLoading ? (
           <div className="p-8 text-center text-[#6e7569]">Loading appointments...</div>
        ) : error ? (
          <div className="p-8 text-center text-red-600">{error}</div>
        ) : appointments.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="h-12 w-12 text-[#b5bbae] mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-[#2f352d]">No appointments found</h3>
            <p className="text-[#6e7569] text-sm mt-1">Customers haven&apos;t booked any slots yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-[#596052] uppercase bg-[#f6f5ef]">
              <tr>
                <th className="px-5 py-3 font-semibold">Date & Time</th>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Notes</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#deded5]">
              {appointments.map(appt => (
                <tr key={appt.id} className="hover:bg-[#fcfbf9] transition-colors text-[#30352e]">
                  <td className="px-5 py-4 font-medium">
                    {formatDate(appt.appointmentDate)}<br/>
                    <span className="text-xs text-[#6e7569] font-normal">{formatTime(appt.startTime)} - {formatTime(appt.endTime)}</span>
                  </td>
                  <td className="px-5 py-4">
                    {appt.customerName || 'Unknown'}<br/>
                    <span className="text-xs text-[#6e7569]">{appt.customerEmail || ''}</span>
                  </td>
                  <td className="px-5 py-4 truncate max-w-xs" title={appt.notes}>
                    {appt.notes || '-'}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${
                      appt.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                      appt.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                      appt.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                      appt.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                      appt.status === 'CANCELLED' ? 'bg-base-200 text-base-content/60' :
                      appt.status === 'NO_SHOW' ? 'bg-red-100 text-red-800' : ''
                    }`}>
                      {appt.status === 'PENDING' ? 'Pending' :
                       appt.status === 'CONFIRMED' ? 'Confirmed' :
                       appt.status === 'REJECTED' ? 'Rejected by shop' :
                       appt.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right space-x-2">
                    {appt.status === 'PENDING' && (
                      <>
                        <button onClick={() => handleStatusUpdate(appt.id, 'CONFIRMED')} className="text-xs font-semibold text-green-600 hover:text-green-800">Confirm</button>
                        <button onClick={() => handleStatusUpdate(appt.id, 'REJECTED')} className="text-xs font-semibold text-red-600 hover:text-red-800">Reject</button>
                      </>
                    )}
                    {appt.status === 'CONFIRMED' && (
                      <>
                        <button onClick={() => handleStatusUpdate(appt.id, 'COMPLETED')} className="text-xs font-semibold text-green-600 hover:text-green-800">Complete</button>
                        <button onClick={() => handleStatusUpdate(appt.id, 'NO_SHOW')} className="text-xs font-semibold text-red-600 hover:text-red-800">No Show</button>
                        <button onClick={() => handleStatusUpdate(appt.id, 'CANCELLED')} className="text-xs font-semibold text-[#6e7569] hover:text-[#2f352d]">Cancel</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
