import type { ReactNode } from 'react';
import { CheckCircle2, Clock3, Mail, Phone, ShieldCheck, XCircle } from 'lucide-react';
import { AuthUser } from '@/types/auth';

interface AccountInfoCardProps {
  user: AuthUser;
}

function fallback(value: string | null | undefined, label = 'Not provided'): string {
  return value && value.trim() ? value : label;
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return 'Not recorded';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not recorded';

  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatDate(value: string | null | undefined): string {
  if (!value) return 'Not recorded';

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not recorded';

  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function InfoRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-base-200/60 bg-base-100/40 px-4 py-3">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[var(--spring-olive)] shadow-sm">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-base-content/35">
          {label}
        </p>
        <p className="mt-1 break-words text-sm font-medium text-base-content/75">
          {value}
        </p>
      </div>
    </div>
  );
}

export function AccountInfoCard({ user }: AccountInfoCardProps) {
  const emailVerified = Boolean(user.emailVerifiedAt);

  return (
    <section className="rounded-2xl border border-base-200/70 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70">
            Account Information
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-base-content">
            Details on file
          </h2>
        </div>

        <span
          className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] ${
            emailVerified
              ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
              : 'border-amber-100 bg-amber-50 text-amber-700'
          }`}
        >
          {emailVerified ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
          {emailVerified ? 'Email verified' : 'Not verified'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <InfoRow label="Phone" value={fallback(user.phone)} icon={<Phone className="h-4 w-4" strokeWidth={1.7} />} />
        <InfoRow
          label="Email Verification"
          value={emailVerified ? formatDateTime(user.emailVerifiedAt) : 'Not verified'}
          icon={<Mail className="h-4 w-4" strokeWidth={1.7} />}
        />
        <InfoRow
          label="Last Login"
          value={formatDateTime(user.lastLoginAt)}
          icon={<Clock3 className="h-4 w-4" strokeWidth={1.7} />}
        />
        <InfoRow
          label="Account Created"
          value={formatDate(user.createdAt)}
          icon={<ShieldCheck className="h-4 w-4" strokeWidth={1.7} />}
        />
        <InfoRow
          label="Last Updated"
          value={formatDateTime(user.updatedAt)}
          icon={<Clock3 className="h-4 w-4" strokeWidth={1.7} />}
        />
      </div>
    </section>
  );
}
