"use client";

import Link from "next/link";
import {
  Store,
  CheckCircle2,
  Wallet,
  Clock,
  Eye,
  ArrowRight,
  PlusCircle,
  BarChart3,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatCard, StatusBadge } from "@/components/dashboard/ui";
import { PaymentHistory } from "@/components/dashboard/payment-history";
import { loadMyListings, loadSellerOverview } from "@/lib/api-loaders";
import { formatBDT } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

export default function SellerDashboardPage() {
  const overviewResource = useApiResource((signal) => loadSellerOverview(signal), []);
  const listingsResource = useApiResource((signal) => loadMyListings(signal), []);
  const overview = overviewResource.data;
  const myListings = (listingsResource.data?.items || []).slice(0, 4);
  const totalViews = (listingsResource.data?.items || []).reduce((sum, l) => sum + l.views, 0);

  if (overviewResource.loading) return <LoadingState />;
  if (overviewResource.error) {
    return <ErrorState message={overviewResource.error} onRetry={overviewResource.reload} />;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title="Seller overview"
        description="Manage your listings, orders, and earnings in one place."
        action={{ href: "/dashboard/seller/listings/create", label: "Create a listing" }}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active listings" value={String(overview?.listings.approved ?? 0)} note="Visible to buyers" icon={Store} tone="emerald" />
        <StatCard label="Items sold" value={String(overview?.listings.sold ?? 0)} note="All-time completed" icon={CheckCircle2} tone="cyan" />
        <StatCard label="Total revenue" value={formatBDT(overview?.revenue.totalRevenue)} note="From paid orders" icon={Wallet} tone="violet" />
        <StatCard label="Pending orders" value={String(overview?.orders.pending ?? 0)} note="Awaiting confirmation" icon={Clock} tone="amber" />
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700"><Eye className="h-5 w-5" /></span>
            <div>
              <p className="text-sm text-slate-500">Listing views</p>
              <p className="text-2xl font-bold text-slate-900">{totalViews.toLocaleString("en-BD")}</p>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-1 text-xs font-medium text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" /> Across your listings
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"><BarChart3 className="h-5 w-5" /></span>
          <p className="mt-3 font-semibold text-emerald-900">Seller rating</p>
          <p className="mt-1 text-xs leading-5 text-emerald-800">
            {(overview?.reviews.averageRating ?? 0) > 0
              ? `${overview?.reviews.averageRating} / 5 from ${overview?.reviews.count} reviews`
              : "No reviews yet. Deliver great items to build your rating."}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="font-semibold text-slate-900">Quick actions</p>
          <div className="mt-3 space-y-2">
            <Link href="/dashboard/seller/listings/create" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <PlusCircle className="h-4 w-4 text-emerald-600" /> Add a new listing <ChevronRight className="ml-auto h-4 w-4 text-slate-300" />
            </Link>
            <Link href="/dashboard/seller/listings" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <Store className="h-4 w-4 text-cyan-600" /> Manage listings <ChevronRight className="ml-auto h-4 w-4 text-slate-300" />
            </Link>
          </div>
        </div>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">Your listings</h2>
            <p className="mt-0.5 text-xs text-slate-500">A preview of your recent items</p>
          </div>
          <Link href="/dashboard/seller/listings" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            Manage all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="divide-y divide-slate-100">
          {listingsResource.loading && <div className="p-5"><LoadingState label="Loading your listings..." /></div>}
          {listingsResource.error && <div className="p-5"><ErrorState message={listingsResource.error} onRetry={listingsResource.reload} /></div>}
          {!listingsResource.loading && !listingsResource.error && myListings.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-slate-500">You haven&apos;t created any listings yet.</p>
          )}
          {myListings.map((listing) => (
            <div key={listing.id} className="flex items-center gap-4 px-5 py-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={listing.images[0]} alt="" className="h-14 w-14 flex-none rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <Link href={`/listings/${listing.id}`} className="truncate text-sm font-semibold text-slate-900 hover:text-emerald-700">
                  {listing.title}
                </Link>
                <p className="mt-1 text-xs text-slate-500">{listing.category} Â· {listing.condition} Â· {listing.views} views</p>
              </div>
              <div className="hidden sm:block"><StatusBadge status={listing.status} /></div>
              <p className="w-24 flex-none text-right text-sm font-semibold text-slate-900">{formatBDT(listing.price)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <PaymentHistory scope="seller" />
      </div>
    </div>
  );
}


