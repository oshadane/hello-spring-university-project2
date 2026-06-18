'use client';

import { type FormEvent, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, ChevronRight, Pencil, RefreshCw, Save, X } from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { CustomerPortalSidebar } from '@/components/layout/CustomerPortalSidebar';
import { ProfileSummaryCard } from '@/components/account/ProfileSummaryCard';
import { AccountInfoCard } from '@/components/account/AccountInfoCard';
import { SecurityInfoCard } from '@/components/account/SecurityInfoCard';
import { authService } from '@/services/authService';
import { AuthUser } from '@/types/auth';
import { ROUTES } from '@/constants/routes';

function cleanError(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : 'Unable to load your account details right now.';
}

export default function AccountPage() {
  return (
    <ProtectedRoute allowedRoles={['CUSTOMER']}>
      <div className="min-h-screen flex flex-col bg-[#fafbf9]">
        <Navbar />
        <AccountContent />
        <Footer />
      </div>
    </ProtectedRoute>
  );
}

function AccountContent() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formFullName, setFormFullName] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updateSuccess, setUpdateSuccess] = useState<string | null>(null);

  const fetchAccount = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.getMe();
      if (response.success && response.data) {
        setUser(response.data);
        setFormFullName(response.data.fullName || '');
        setFormPhone(response.data.phone || '');
      } else {
        setUser(null);
        setError(response.message || 'Unable to load your account details right now.');
      }
    } catch (fetchError) {
      setUser(null);
      setError(cleanError(fetchError));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(fetchAccount);
  }, [fetchAccount]);

  const handleStartEdit = () => {
    if (!user) return;

    setFormFullName(user.fullName || '');
    setFormPhone(user.phone || '');
    setUpdateError(null);
    setUpdateSuccess(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setUpdateError(null);
    setUpdateSuccess(null);
    if (user) {
      setFormFullName(user.fullName || '');
      setFormPhone(user.phone || '');
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSaving) return;

    const fullName = formFullName.trim();
    const phone = formPhone.trim();

    if (!fullName) {
      setUpdateError('Full name is required.');
      return;
    }

    setIsSaving(true);
    setUpdateError(null);
    setUpdateSuccess(null);

    try {
      const response = await authService.updateMe({
        fullName,
        phone: phone || null,
      });

      if (response.success && response.data) {
        setUser(response.data);
        setFormFullName(response.data.fullName || '');
        setFormPhone(response.data.phone || '');
        setIsEditing(false);
        setUpdateSuccess(response.message || 'Account details updated successfully.');
      } else {
        setUpdateError(response.message || 'Unable to update your account details right now.');
      }
    } catch (saveError) {
      setUpdateError(cleanError(saveError));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="flex-grow">
      <div className="w-full mx-auto px-4 md:px-8 lg:px-12 xl:px-16 py-8 lg:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          <CustomerPortalSidebar />

          <div className="min-w-0 flex-grow">
            <div className="mb-8 lg:mb-10">
              <Link
                href={ROUTES.CUSTOMER_PORTAL}
                className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70 transition-colors hover:text-[var(--spring-olive)]"
              >
                <ChevronRight className="h-3.5 w-3.5 rotate-180" />
                Back to portal
              </Link>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="text-3xl lg:text-4xl font-[family-name:var(--font-playfair)] font-bold tracking-tight text-base-content">
                    Account Details
                  </h1>
                  <p className="mt-2 max-w-2xl text-[15px] leading-6 text-base-content/55">
                    Review the profile information connected to your Hello Spring customer account.
                  </p>
                </div>
              </div>
            </div>

            {isLoading ? (
              <AccountLoadingState />
            ) : error ? (
              <AccountErrorState message={error} onRetry={fetchAccount} />
            ) : user ? (
              <div className="space-y-5">
                <ProfileSummaryCard user={user} />
                <EditableProfileCard
                  fullName={formFullName}
                  phone={formPhone}
                  isEditing={isEditing}
                  isSaving={isSaving}
                  error={updateError}
                  success={updateSuccess}
                  onFullNameChange={setFormFullName}
                  onPhoneChange={setFormPhone}
                  onEdit={handleStartEdit}
                  onCancel={handleCancelEdit}
                  onSubmit={handleSubmit}
                />
                <AccountInfoCard user={user} />
                <SecurityInfoCard />
              </div>
            ) : (
              <AccountErrorState
                message="We could not find account details for the current session."
                onRetry={fetchAccount}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function EditableProfileCard({
  fullName,
  phone,
  isEditing,
  isSaving,
  error,
  success,
  onFullNameChange,
  onPhoneChange,
  onEdit,
  onCancel,
  onSubmit,
}: {
  fullName: string;
  phone: string;
  isEditing: boolean;
  isSaving: boolean;
  error: string | null;
  success: string | null;
  onFullNameChange: (value: string) => void;
  onPhoneChange: (value: string) => void;
  onEdit: () => void;
  onCancel: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <section className="rounded-2xl border border-base-200/70 bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70">
            Editable Details
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-base-content">
            Name and phone number
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-base-content/55">
            These details are used for your customer profile and appointment contact information.
          </p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-[var(--spring-green)]/25 bg-[var(--spring-green)]/8 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--spring-olive)] transition-all hover:bg-[var(--spring-green)]/14"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
        )}
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <label className="form-control w-full">
            <span className="label pb-1">
              <span className="label-text text-xs font-bold uppercase tracking-[0.12em] text-base-content/45">
                Full Name
              </span>
            </span>
            <input
              type="text"
              value={fullName}
              onChange={(event) => onFullNameChange(event.target.value)}
              disabled={!isEditing || isSaving}
              maxLength={150}
              className="input input-bordered w-full rounded-xl bg-base-100/40 text-sm disabled:border-base-200 disabled:bg-base-100/40 disabled:text-base-content/70"
              placeholder="Enter your full name"
            />
          </label>

          <label className="form-control w-full">
            <span className="label pb-1">
              <span className="label-text text-xs font-bold uppercase tracking-[0.12em] text-base-content/45">
                Phone
              </span>
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(event) => onPhoneChange(event.target.value)}
              disabled={!isEditing || isSaving}
              maxLength={30}
              className="input input-bordered w-full rounded-xl bg-base-100/40 text-sm disabled:border-base-200 disabled:bg-base-100/40 disabled:text-base-content/70"
              placeholder="Not provided"
            />
          </label>
        </div>

        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        {success && !isEditing && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {success}
          </div>
        )}

        {isEditing && (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-base-200 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-base-content/60 transition-all hover:bg-base-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-sm transition-all hover:bg-[var(--spring-green-dark)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Saving
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}

function AccountLoadingState() {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-base-200/70 bg-white p-6 shadow-sm">
        <div className="flex animate-pulse items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-base-200/60" />
          <div className="flex-1 space-y-3">
            <div className="h-3 w-28 rounded bg-base-200/60" />
            <div className="h-6 w-56 max-w-full rounded bg-base-200/60" />
            <div className="h-4 w-72 max-w-full rounded bg-base-200/40" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-20 animate-pulse rounded-xl border border-base-200/70 bg-white"
            style={{ animationDelay: `${item * 80}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

function AccountErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="rounded-2xl border border-red-100 bg-red-50 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-500">
            <AlertCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-red-700">Unable to load account</p>
            <p className="mt-1 text-sm leading-6 text-red-600/80">{message}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-100 bg-white px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-red-600 shadow-sm transition-all hover:bg-red-50 hover:shadow-md"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try Again
        </button>
      </div>
    </div>
  );
}
