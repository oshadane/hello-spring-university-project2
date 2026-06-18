import { CheckCircle2, UserRound, XCircle } from 'lucide-react';
import { AuthUser } from '@/types/auth';

interface ProfileSummaryCardProps {
  user: AuthUser;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2);

  if (parts.length === 0) return 'HS';

  return parts.map((part) => part[0]?.toUpperCase()).join('');
}

function formatRole(role: AuthUser['role']): string {
  return role
    .split('_')
    .map((part) => part.charAt(0) + part.slice(1).toLowerCase())
    .join(' ');
}

export function ProfileSummaryCard({ user }: ProfileSummaryCardProps) {
  const isActive = user.isActive === true;
  const statusLabel = user.isActive === undefined ? 'Status unavailable' : isActive ? 'Active' : 'Inactive';

  return (
    <section className="rounded-2xl border border-base-200/70 bg-white p-6 shadow-sm">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[var(--spring-green)]/12 text-xl font-bold text-[var(--spring-olive)] ring-1 ring-[var(--spring-green)]/20">
            {user.fullName ? getInitials(user.fullName) : <UserRound className="h-7 w-7" strokeWidth={1.6} />}
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70">
              Customer Profile
            </p>
            <h2 className="mt-1 truncate text-2xl font-bold tracking-tight text-base-content">
              {user.fullName || 'Not provided'}
            </h2>
            <p className="mt-1 truncate text-sm text-base-content/55">
              {user.email || 'Not provided'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 sm:justify-end">
          <span className="inline-flex items-center rounded-full border border-[var(--spring-green)]/20 bg-[var(--spring-green)]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--spring-olive)]">
            {formatRole(user.role)}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${
              isActive
                ? 'border-emerald-100 bg-emerald-50 text-emerald-700'
                : 'border-base-200 bg-base-100 text-base-content/45'
            }`}
          >
            {isActive ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
            {statusLabel}
          </span>
        </div>
      </div>
    </section>
  );
}
