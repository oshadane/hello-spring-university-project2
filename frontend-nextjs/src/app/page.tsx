import Link from "next/link";
import { ROUTES } from "@/constants/routes";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-base-200 p-8">
      <main className="flex flex-col items-center gap-8 max-w-2xl text-center">
        <h1 className="text-5xl font-bold text-primary">
          Hello Spring
        </h1>
        <p className="text-xl text-base-content/80">
          AI Integrated Smart Fashion E-Commerce Platform
        </p>

        <div className="flex gap-4 items-center flex-col sm:flex-row mt-8">
          <Link href={ROUTES.PRODUCTS} className="btn btn-primary btn-lg">
            View Products
          </Link>
          <Link href={ROUTES.LOGIN} className="btn btn-outline btn-lg">
            Login
          </Link>
          <Link href={ROUTES.REGISTER} className="btn btn-ghost btn-lg">
            Register
          </Link>
        </div>
      </main>
    </div>
  );
}
