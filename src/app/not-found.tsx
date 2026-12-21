import Link from "next/link";
import { ShoppingBag, ArrowLeft, Search, Home } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-16 text-center">
      <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white">
          <ShoppingBag className="h-5 w-5" />
        </span>
        <span className="text-lg tracking-tight">
          Beche<span className="text-emerald-600">daw</span>
        </span>
      </Link>

      <p className="mt-12 text-7xl font-extrabold tracking-tight text-emerald-600 sm:text-8xl">404</p>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        We couldn&apos;t find that page
      </h1>
      <p className="mt-3 max-w-md text-slate-600">
        The page may have moved, or the link might be out of date. Let&apos;s get you back to
        something useful.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <Home className="h-4 w-4" /> Back to home
        </Link>
        <Link
          href="/listings"
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
        >
          <Search className="h-4 w-4" /> Browse listings
        </Link>
      </div>

      <Link href="/contact" className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-emerald-700">
        <ArrowLeft className="h-4 w-4" /> Need help? Contact support
      </Link>
    </main>
  );
}
