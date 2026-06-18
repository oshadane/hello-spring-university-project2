import { LockKeyhole } from 'lucide-react';

export function SecurityInfoCard() {
  return (
    <section className="rounded-2xl border border-[var(--spring-green)]/20 bg-[var(--spring-green)]/8 p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[var(--spring-olive)] shadow-sm">
          <LockKeyhole className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--spring-olive)]/70">
            Security
          </p>
          <h2 className="mt-1 text-lg font-bold tracking-tight text-base-content">
            Keep your details private
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-base-content/60">
            Your account is protected using secure authentication. Never share your password or verification details.
          </p>
        </div>
      </div>
    </section>
  );
}
