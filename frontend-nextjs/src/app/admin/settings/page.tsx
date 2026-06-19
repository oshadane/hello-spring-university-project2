'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock3,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Save,
  Shield,
  SlidersHorizontal,
  Store,
  UserRound,
  Pencil,
} from 'lucide-react';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { LoadingState } from '@/components/feedback/LoadingState';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { useAuthContext } from '@/context/AuthContext';
import { authService } from '@/services/authService';
import { shopService } from '@/services/shopService';
import { ShopStatus, UpdateShopStatusRequest } from '@/types/shop';

type SettingsSection = 'profile' | 'shop';

interface ShopSettingsForm {
  open: boolean;
  message: string;
  openTime: string;
  closeTime: string;
  timezone: string;
  contactNumber: string;
  address: string;
  appointmentSlotDurationMinutes: string;
}

interface ProfileSettingsForm {
  fullName: string;
  phone: string;
}

const defaultShopForm: ShopSettingsForm = {
  open: false,
  message: '',
  openTime: '09:00',
  closeTime: '18:00',
  timezone: 'Asia/Colombo',
  contactNumber: '',
  address: '',
  appointmentSlotDurationMinutes: '30',
};

export default function AdminSettingsPage() {
  return (
    <ProtectedRoute allowedRoles={['OWNER']}>
      <AdminLayout>
        <AdminSettingsContent />
      </AdminLayout>
    </ProtectedRoute>
  );
}

function AdminSettingsContent() {
  const { user, refreshUser } = useAuthContext();
  const [activeSection, setActiveSection] = useState<SettingsSection>('profile');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isEditingShop, setIsEditingShop] = useState(false);
  const [profileForm, setProfileForm] = useState<ProfileSettingsForm>(() => ({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
  }));
  const [shopStatus, setShopStatus] = useState<ShopStatus | null>(null);
  const [shopForm, setShopForm] = useState<ShopSettingsForm>(defaultShopForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const loadShopStatus = useCallback(async (refresh = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    setError(null);

    try {
      const response = await shopService.getShopStatus();
      setShopStatus(response.data);
      setShopForm(toShopForm(response.data));
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to load shop settings.');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      void loadShopStatus();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadShopStatus]);

  const profileRows = useMemo(() => {
    return [
      { label: 'Email Address', value: user?.email || 'Unavailable' },
      { label: 'Role', value: formatRole(user?.role) },
      { label: 'Account Status', value: user?.isActive === false ? 'Inactive' : 'Active' },
      { label: 'Last Login', value: formatDateTime(user?.lastLoginAt) },
    ];
  }, [user]);

  const handleSaveProfileSettings = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const response = await authService.updateMe({
        fullName: profileForm.fullName.trim(),
        phone: profileForm.phone.trim() || null,
      });
      setProfileForm({
        fullName: response.data.fullName,
        phone: response.data.phone || '',
      });
      await refreshUser();
      setSuccessMessage(response.message || 'Profile settings saved.');
      setIsEditingProfile(false);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to save profile settings.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveShopSettings = async (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const payload = buildShopPayload(shopForm);
      const response = await shopService.updateShopStatus(payload);
      setShopStatus(response.data);
      setShopForm(toShopForm(response.data));
      setSuccessMessage(response.message || 'Shop settings saved.');
      setIsEditingShop(false);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to save shop settings.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingState message="Loading settings..." />;
  }

  return (
    <div className="mx-auto max-w-7xl space-y-7">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-normal text-[#20251f] md:text-4xl">Settings</h1>
          <p className="mt-2 text-sm font-medium text-[#6b7367]">
            Manage owner profile visibility and live shop configuration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void loadShopStatus(true)}
            disabled={isRefreshing || isSaving}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#d9ddd1] bg-white px-4 text-sm font-bold text-[#596052] shadow-sm transition hover:border-[var(--spring-green)] hover:text-[var(--spring-olive)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          {activeSection === 'profile' && !isEditingProfile ? (
            <button
              type="button"
              onClick={() => setIsEditingProfile(true)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3f473c]"
            >
              <Pencil className="h-4 w-4" />
              Edit Profile
            </button>
          ) : activeSection === 'shop' && !isEditingShop ? (
            <button
              type="button"
              onClick={() => setIsEditingShop(true)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3f473c]"
            >
              <Pencil className="h-4 w-4" />
              Edit Shop
            </button>
          ) : (
            <button
              type="button"
              onClick={() => activeSection === 'profile'
                ? void handleSaveProfileSettings()
                : void handleSaveShopSettings()}
              disabled={isSaving || (activeSection === 'profile' && !profileForm.fullName.trim())}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3f473c] disabled:cursor-not-allowed disabled:bg-[#9aa093]"
            >
              {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </button>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="rounded-lg border border-[#bbf7d0] bg-[#f0fdf4] px-5 py-3.5 text-sm font-bold text-[#166534] shadow-sm">
          {successMessage}
        </div>
      )}

      {error && (
        <ErrorMessage title="Settings unavailable" message={error} />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="space-y-2 rounded-lg border border-[#d9ddd1] bg-white p-3 shadow-sm lg:sticky lg:top-24 lg:self-start">
          <SettingsNavButton
            active={activeSection === 'profile'}
            icon={UserRound}
            label="Profile Settings"
            description="Personal and account details"
            onClick={() => setActiveSection('profile')}
          />
          <SettingsNavButton
            active={activeSection === 'shop'}
            icon={Store}
            label="Shop Settings"
            description="Status, hours, contact"
            onClick={() => setActiveSection('shop')}
          />
          <StaticNavItem icon={Bell} label="Notifications" description="Logs live in notification panel" />
          <StaticNavItem icon={Shield} label="Security" description="Authentication is backend managed" />
          <StaticNavItem icon={SlidersHorizontal} label="System" description="No editable settings yet" />
        </aside>

        <div className="min-w-0">
          {activeSection === 'profile' ? (
            <ProfileSettingsPanel
              form={profileForm}
              rows={profileRows}
              initials={getInitials(user?.fullName)}
              role={formatRole(user?.role)}
              isSaving={isSaving}
              isEditing={isEditingProfile}
              onChange={setProfileForm}
              onSubmit={handleSaveProfileSettings}
              onEdit={() => setIsEditingProfile(true)}
              onCancel={() => {
                setProfileForm({
                  fullName: user?.fullName || '',
                  phone: user?.phone || '',
                });
                setIsEditingProfile(false);
                setError(null);
                setSuccessMessage(null);
              }}
            />
          ) : (
            <ShopSettingsPanel
              form={shopForm}
              status={shopStatus}
              isSaving={isSaving}
              isEditing={isEditingShop}
              onChange={setShopForm}
              onSubmit={handleSaveShopSettings}
              onEdit={() => setIsEditingShop(true)}
              onCancel={() => {
                if (shopStatus) {
                  setShopForm(toShopForm(shopStatus));
                }
                setIsEditingShop(false);
                setError(null);
                setSuccessMessage(null);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface SettingsNavButtonProps {
  active: boolean;
  icon: typeof UserRound;
  label: string;
  description: string;
  onClick: () => void;
}

function SettingsNavButton({ active, icon: Icon, label, description, onClick }: SettingsNavButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition ${
        active
          ? 'bg-[var(--spring-olive)] text-white shadow-sm'
          : 'text-[#596052] hover:bg-[#f6f7f3] hover:text-[#2f352d]'
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" />
      <span className="min-w-0">
        <span className="block text-sm font-bold">{label}</span>
        <span className={`block truncate text-xs font-medium ${active ? 'text-white/80' : 'text-[#8e9687]'}`}>
          {description}
        </span>
      </span>
    </button>
  );
}

function StaticNavItem({ icon: Icon, label, description }: Omit<SettingsNavButtonProps, 'active' | 'onClick'>) {
  return (
    <div className="flex items-center gap-3 rounded-lg px-3 py-3 text-[#9aa093]">
      <Icon className="h-4 w-4 shrink-0" />
      <span className="min-w-0">
        <span className="block text-sm font-bold">{label}</span>
        <span className="block truncate text-xs font-medium">{description}</span>
      </span>
    </div>
  );
}

function ProfileSettingsPanel({
  form,
  rows,
  initials,
  role,
  isSaving,
  isEditing,
  onChange,
  onSubmit,
  onEdit,
  onCancel,
}: {
  form: ProfileSettingsForm;
  rows: Array<{ label: string; value: string }>;
  initials: string;
  role: string;
  isSaving: boolean;
  isEditing: boolean;
  onChange: (form: ProfileSettingsForm) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onEdit: () => void;
  onCancel: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="rounded-lg border border-[#d9ddd1] bg-white p-5 shadow-sm md:p-6">
      <div className="mb-6 flex flex-col gap-4 border-b border-[#edf0e8] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-[#d8dece] text-2xl font-bold text-[var(--spring-olive)] ring-4 ring-[#f5f6f1]">
            {initials}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-[#20251f]">Profile Settings</h2>
              {!isEditing && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf2e8] text-[var(--spring-olive)] transition hover:bg-[#e4eadf]"
                  aria-label="Edit Profile"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="mt-1 text-sm font-medium text-[#6b7367]">Owner account details from the authenticated session.</p>
          </div>
        </div>
        <span className="inline-flex h-9 items-center justify-center rounded-lg bg-[#edf2e8] px-3 text-xs font-bold text-[var(--spring-olive)]">
          {role}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <EditableField
          label="Full Name"
          value={form.fullName}
          maxLength={150}
          required
          isEditing={isEditing}
          onChange={(value) => onChange({ ...form, fullName: value })}
        />
        <EditableField
          label="Phone Number"
          value={form.phone}
          maxLength={30}
          isEditing={isEditing}
          onChange={(value) => onChange({ ...form, phone: value })}
        />
        {rows.map((row) => (
          <ReadOnlyField key={row.label} label={row.label} value={row.value} />
        ))}
      </div>

      {isEditing && (
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="inline-flex h-11 items-center justify-center rounded-lg border border-[#d9ddd1] bg-white px-5 text-sm font-bold text-[#596052] shadow-sm transition hover:bg-[#f6f7f3] hover:text-[#2f352d] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving || !form.fullName.trim()}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3f473c] disabled:cursor-not-allowed disabled:bg-[#9aa093]"
          >
            {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile
          </button>
        </div>
      )}
    </form>
  );
}

function EditableField({
  label,
  value,
  maxLength,
  required,
  isEditing,
  onChange,
}: {
  label: string;
  value: string;
  maxLength: number;
  required?: boolean;
  isEditing: boolean;
  onChange: (value: string) => void;
}) {
  if (!isEditing) {
    return (
      <div>
        <label className="text-sm font-bold text-[#596052]">{label}</label>
        <div className="mt-2 flex min-h-11 items-center rounded-lg border border-[#dfe3d8] bg-[#f8f9f5] px-3 text-sm font-semibold text-[#30352e]">
          {value || '--'}
        </div>
      </div>
    );
  }

  const inputId = label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div>
      <label className="text-sm font-bold text-[#596052]" htmlFor={inputId}>{label}</label>
      <input
        id={inputId}
        value={value}
        maxLength={maxLength}
        required={required}
        onChange={(event) => onChange(event.target.value)}
        className="admin-input mt-2"
      />
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="text-sm font-bold text-[#8e9687]">{label}</label>
      <div className="mt-2 flex min-h-11 items-center rounded-lg border border-[#ebede6] bg-[#f3f5f0] px-3 text-sm font-semibold text-[#8e9687] cursor-not-allowed">
        {value}
      </div>
    </div>
  );
}

function ShopSettingsPanel({
  form,
  status,
  isSaving,
  isEditing,
  onChange,
  onSubmit,
  onEdit,
  onCancel,
}: {
  form: ShopSettingsForm;
  status: ShopStatus | null;
  isSaving: boolean;
  isEditing: boolean;
  onChange: (form: ShopSettingsForm) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onEdit: () => void;
  onCancel: () => void;
}) {
  const setField = <TField extends keyof ShopSettingsForm>(field: TField, value: ShopSettingsForm[TField]) => {
    onChange({ ...form, [field]: value });
  };

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="rounded-lg border border-[#d9ddd1] bg-white p-5 shadow-sm md:p-6">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-[#20251f]">Shop Settings</h2>
              {!isEditing && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#edf2e8] text-[var(--spring-olive)] transition hover:bg-[#e4eadf]"
                  aria-label="Edit Shop"
                >
                  <Pencil className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="mt-1 text-sm font-medium text-[#6b7367]">
              Controls the public shop status and appointment configuration.
            </p>
          </div>
          <span
            className={`inline-flex h-9 items-center gap-2 rounded-lg px-3 text-xs font-bold ${
              form.open ? 'bg-[#e4f2dd] text-[#3d6c34]' : 'bg-[#f7e4df] text-[#9b4035]'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {form.open ? 'Open' : 'Closed'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(280px,0.45fr)]">
          <div className="space-y-5">
            <label className="flex items-center justify-between gap-4 rounded-lg border border-[#dfe3d8] bg-[#f8f9f5] px-4 py-3">
              <span>
                <span className="block text-sm font-bold text-[#2f352d]">Shop Open Status</span>
                <span className="block text-xs font-medium text-[#7b8275]">Shown on public and mobile shop surfaces.</span>
              </span>
              <input
                type="checkbox"
                className="toggle border-[#b8c4aa] bg-[#dfe6d5] checked:border-[var(--spring-olive)] checked:bg-[var(--spring-olive)] disabled:opacity-60"
                checked={form.open}
                disabled={!isEditing}
                onChange={(event) => setField('open', event.target.checked)}
              />
            </label>

            <div>
              <label className="text-sm font-bold text-[#596052]" htmlFor="shop-message">Status Message</label>
              {!isEditing ? (
                <div className="mt-2 min-h-[5.5rem] rounded-lg border border-[#dfe3d8] bg-[#f8f9f5] px-3 py-2 text-sm font-semibold text-[#30352e]">
                  {form.message || '--'}
                </div>
              ) : (
                <textarea
                  id="shop-message"
                  value={form.message}
                  onChange={(event) => setField('message', event.target.value)}
                  maxLength={500}
                  rows={4}
                  className="admin-input mt-2 resize-y"
                  placeholder="Shop is open today"
                />
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <LabeledInput
                icon={Clock3}
                id="open-time"
                label="Open Time"
                type="time"
                value={form.openTime}
                isEditing={isEditing}
                onChange={(value) => setField('openTime', value)}
              />
              <LabeledInput
                icon={Clock3}
                id="close-time"
                label="Close Time"
                type="time"
                value={form.closeTime}
                isEditing={isEditing}
                onChange={(value) => setField('closeTime', value)}
              />
              <LabeledInput
                icon={Store}
                id="timezone"
                label="Timezone"
                value={form.timezone}
                isEditing={isEditing}
                onChange={(value) => setField('timezone', value)}
              />
              <LabeledInput
                icon={Clock3}
                id="slot-duration"
                label="Slot Duration"
                type="number"
                min={1}
                value={form.appointmentSlotDurationMinutes}
                isEditing={isEditing}
                onChange={(value) => setField('appointmentSlotDurationMinutes', value)}
              />
              <LabeledInput
                icon={Phone}
                id="contact-number"
                label="Contact Number"
                value={form.contactNumber}
                isEditing={isEditing}
                onChange={(value) => setField('contactNumber', value)}
              />
              <LabeledInput
                icon={MapPin}
                id="shop-address"
                label="Shop Address"
                value={form.address}
                isEditing={isEditing}
                onChange={(value) => setField('address', value)}
              />
            </div>
          </div>

          <div className="space-y-4 rounded-lg bg-[#f6f7f3] p-4">
            <PreviewRow icon={Store} label="Public Status" value={form.open ? 'Open' : 'Closed'} />
            <PreviewRow icon={Clock3} label="Hours" value={`${form.openTime || '--'} - ${form.closeTime || '--'}`} />
            <PreviewRow icon={Mail} label="Timezone" value={form.timezone || '--'} />
            <PreviewRow icon={Phone} label="Contact" value={form.contactNumber || '--'} />
            <PreviewRow icon={MapPin} label="Address" value={form.address || '--'} />
            <div className="border-t border-[#dfe3d8] pt-4 text-xs font-medium text-[#7b8275]">
              Last updated {formatDateTime(status?.updatedAt)}
            </div>
          </div>
        </div>

        {isEditing && (
          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="inline-flex h-11 items-center justify-center rounded-lg border border-[#d9ddd1] bg-white px-5 text-sm font-bold text-[#596052] shadow-sm transition hover:bg-[#f6f7f3] hover:text-[#2f352d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--spring-olive)] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#3f473c] disabled:cursor-not-allowed disabled:bg-[#9aa093]"
            >
              {isSaving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Shop Settings
            </button>
          </div>
        )}
      </section>
    </form>
  );
}

interface LabeledInputProps {
  icon: typeof Clock3;
  id: string;
  label: string;
  value: string;
  type?: string;
  min?: number;
  isEditing: boolean;
  onChange: (value: string) => void;
}

function LabeledInput({ icon: Icon, id, label, value, type = 'text', min, isEditing, onChange }: LabeledInputProps) {
  if (!isEditing) {
    return (
      <div>
        <label className="text-sm font-bold text-[#596052]">{label}</label>
        <div className="relative mt-2 flex min-h-11 items-center rounded-lg border border-[#dfe3d8] bg-[#f8f9f5] pl-10 pr-3 text-sm font-semibold text-[#30352e]">
          <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e9687]" />
          {value || '--'}
        </div>
      </div>
    );
  }

  return (
    <div>
      <label className="text-sm font-bold text-[#596052]" htmlFor={id}>{label}</label>
      <div className="relative mt-2">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8e9687]" />
        <input
          id={id}
          type={type}
          min={min}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="admin-input"
          style={{ paddingLeft: '2.5rem' }}
        />
      </div>
    </div>
  );
}

function PreviewRow({ icon: Icon, label, value }: { icon: typeof Store; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--spring-olive)]">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-bold uppercase text-[#8e9687]">{label}</span>
        <span className="block break-words text-sm font-bold text-[#2f352d]">{value}</span>
      </span>
    </div>
  );
}

function toShopForm(status: ShopStatus): ShopSettingsForm {
  return {
    open: status.open,
    message: status.message || '',
    openTime: status.openTime || defaultShopForm.openTime,
    closeTime: status.closeTime || defaultShopForm.closeTime,
    timezone: status.timezone || defaultShopForm.timezone,
    contactNumber: status.contactNumber || '',
    address: status.address || '',
    appointmentSlotDurationMinutes: String(
      status.appointmentSlotDurationMinutes || Number(defaultShopForm.appointmentSlotDurationMinutes)
    ),
  };
}

function buildShopPayload(form: ShopSettingsForm): UpdateShopStatusRequest {
  const payload: UpdateShopStatusRequest = {
    open: form.open,
    message: form.message.trim(),
    openTime: form.openTime,
    closeTime: form.closeTime,
    appointmentSlotDurationMinutes: Math.max(1, Number(form.appointmentSlotDurationMinutes) || 30),
  };

  const timezone = form.timezone.trim();
  const contactNumber = form.contactNumber.trim();
  const address = form.address.trim();

  if (timezone) {
    payload.timezone = timezone;
  }
  if (contactNumber) {
    payload.contactNumber = contactNumber;
  }
  if (address) {
    payload.address = address;
  }

  return payload;
}

function formatRole(role?: string | null): string {
  if (!role) {
    return 'Owner';
  }

  return role
    .toLowerCase()
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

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

function formatDateTime(value?: string | null): string {
  if (!value) {
    return 'not recorded';
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
