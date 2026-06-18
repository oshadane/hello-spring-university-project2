import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { shopService } from "@/services/shopService";

export default async function Home() {
  // Try to fetch shop status, gracefully fallback if offline
  let shopStatus = null;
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
      <div className="flex flex-col items-center justify-center min-h-[80vh] bg-base-100 px-4">
        {shopStatus && (
          <div className={`badge ${shopStatus.isOpen ? 'badge-success' : 'badge-warning'} gap-2 mb-6 p-4 shadow-sm font-medium`}>
            {shopStatus.isOpen ? 'Shop is Open' : 'Shop is Closed'} 
            <span className="opacity-70 font-normal ml-1">({shopStatus.openTime} - {shopStatus.closeTime})</span>
          </div>
        )}
        
        <main className="flex flex-col items-center gap-6 max-w-3xl text-center">
          <h1 className="text-5xl md:text-7xl font-bold text-base-content tracking-tight font-playfair">
            Hello Spring
          </h1>
          <p className="text-xl md:text-2xl text-base-content/70 font-light max-w-xl">
            Discover the perfect style for your everyday moments with our smart fashion collection.
          </p>

          <div className="flex gap-4 items-center flex-col sm:flex-row mt-8">
            <Link href={ROUTES.PRODUCTS} className="btn btn-primary btn-lg rounded-full px-8 shadow-md">
              Shop Collection
            </Link>
          </div>
        </main>
      </div>
    </PublicLayout>
  );
}
