import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Layers, Search } from "lucide-react";
import { categories, listings } from "@/lib/mock-data";

export const metadata = {
  title: "Categories",
  description: "Browse pre-owned goods by category on Bechedaw.com.",
};

export default function CategoriesPage() {
  const total = listings.length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 px-6 py-10 sm:px-10">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="absolute -bottom-10 left-10 h-40 w-40 rounded-full bg-cyan-200/40 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-semibold text-emerald-700">
            <Layers className="h-3.5 w-3.5" /> Explore the marketplace
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Browse by category
          </h1>
          <p className="mt-3 text-slate-600">
            Find quality pre-owned goods across {categories.length} popular categories. Every listing is reviewed before it goes live, so you can shop with confidence.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/listings"
              className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Search className="h-4 w-4" /> Browse all listings
            </Link>
            <span className="inline-flex items-center rounded-full bg-white/80 px-4 py-2.5 text-sm font-medium text-slate-600 ring-1 ring-slate-200">
              {total}+ active listings
            </span>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/listings?category=${encodeURIComponent(c.name)}`}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="aspect-[4/3] overflow-hidden">
              <img
                src={c.image}
                alt={c.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
            <div className="absolute inset-x-0 top-0 flex items-start justify-between p-4">
              <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur">
                {c.count} listings
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5">
              <h2 className="text-xl font-semibold text-white">{c.name}</h2>
              <p className="mt-1 text-sm text-slate-200">{c.description}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-300">
                Explore {c.name} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Can&apos;t find what you need?</h2>
            <p className="mt-1 text-sm text-slate-600">Use search and filters on the listings page to narrow down by price, condition, and location.</p>
          </div>
          <Link href="/listings" className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">
            Go to search <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
