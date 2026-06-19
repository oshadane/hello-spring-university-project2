import Link from "next/link";
import { Clock3, MapPin, Phone, Store } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { shopService } from "@/services/shopService";
import { ShopStatus } from "@/types/shop";

export default async function Home() {
  // Try to fetch shop status, gracefully fallback if offline
  let shopStatus: ShopStatus | null = null;
  try {
    const res = await shopService.getShopStatus();
    if (res?.success) {
      shopStatus = res.data;
    }
  } catch (error) {
    console.error("Failed to fetch shop status:", error);
  }

  return (
    <PublicLayout>
      <div className="min-h-[80vh] bg-[#fbfaf6] px-4 py-12 md:px-8">
        <main className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_390px]">
          <section className="flex flex-col items-start gap-6 text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#edf2e8] px-4 py-2 text-sm font-bold text-[var(--spring-olive)]">
              <Store className="h-4 w-4" />
              Smart fashion, local fitting support
            </span>
            <div>
              <h1 className="max-w-3xl text-5xl font-bold tracking-normal text-[#20251f] md:text-7xl">
                Hello Spring
              </h1>
              <p className="mt-5 max-w-2xl text-xl font-light leading-8 text-[#5f675b] md:text-2xl">
                Discover the perfect style for your everyday moments with our smart fashion collection.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href={ROUTES.PRODUCTS}
                className="inline-flex h-12 items-center justify-center rounded-lg bg-[var(--spring-olive)] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#3f473c]"
              >
                Shop Collection
              </Link>
              <Link
                href={ROUTES.APPOINTMENT_BOOK}
                className="inline-flex h-12 items-center justify-center rounded-lg border border-[#d9ddd1] bg-white px-6 text-sm font-bold text-[#596052] shadow-sm transition hover:border-[var(--spring-green)] hover:text-[var(--spring-olive)]"
              >
                Book a Visit
              </Link>
            </div>
          </section>

          <ShopStatusPanel shopStatus={shopStatus} />
        </main>
      </div>
    </PublicLayout>
  );
}

function ShopStatusPanel({ shopStatus }: { shopStatus: ShopStatus | null }) {
  if (!shopStatus) {
    return (
      <aside className="rounded-lg border border-[#e1dfd5] bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#f3f0e8] text-[#807767]">
            <Store className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold uppercase text-[#8e9687]">Physical Shop</p>
            <h2 className="text-2xl font-bold text-[#20251f]">Status unavailable</h2>
          </div>
        </div>
        <p className="mt-5 text-sm leading-6 text-[#6b7367]">
          We could not load the live shop status right now. You can still browse the collection online.
        </p>
      </aside>
    );
  }

  const statusClasses = shopStatus.open
    ? {
        panel: 'border-[#c8dfbd] bg-[#f4fbf0]',
        icon: 'bg-[#dcefd4] text-[#386f34]',
        pill: 'bg-[#dcefd4] text-[#386f34]',
        title: 'Physical shop is open',
      }
    : {
        panel: 'border-[#ead4c8] bg-[#fff7f2]',
        icon: 'bg-[#f5dfd5] text-[#9b4035]',
        pill: 'bg-[#f5dfd5] text-[#9b4035]',
        title: 'Physical shop is closed',
      };

  return (
    <aside className={`rounded-lg border p-6 shadow-sm ${statusClasses.panel}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`flex h-12 w-12 items-center justify-center rounded-lg ${statusClasses.icon}`}>
            <Store className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold uppercase text-[#7b8275]">Physical Shop</p>
            <h2 className="text-2xl font-bold text-[#20251f]">{statusClasses.title}</h2>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${statusClasses.pill}`}>
          {shopStatus.open ? 'Open' : 'Closed'}
        </span>
      </div>

      <p className="mt-5 text-sm leading-6 text-[#4f584c]">
        {shopStatus.message || (shopStatus.open ? 'Visit us during today\'s shop hours.' : 'Our online collection remains available.')}
      </p>

      <div className="mt-6 space-y-3">
        <StatusDetail
          icon={Clock3}
          label="Today"
          value={`${shopStatus.openTime || '--'} - ${shopStatus.closeTime || '--'}`}
        />
        {shopStatus.contactNumber && (
          <StatusDetail icon={Phone} label="Contact" value={shopStatus.contactNumber} />
        )}
        {shopStatus.address && (
          <StatusDetail icon={MapPin} label="Address" value={shopStatus.address} />
        )}
      </div>

      <div className="mt-6 rounded-lg bg-white/70 p-4 text-xs font-semibold text-[#6b7367]">
        Book an appointment for a personalized styling service.
      </div>
    </aside>
  );
}

function StatusDetail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Clock3;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white/70 px-4 py-3">
      <Icon className="h-4 w-4 shrink-0 text-[var(--spring-olive)]" />
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase text-[#8e9687]">{label}</p>
        <p className="break-words text-sm font-bold text-[#2f352d]">{value}</p>
      </div>
    </div>
  );
}
