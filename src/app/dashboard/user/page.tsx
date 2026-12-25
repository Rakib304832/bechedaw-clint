"use client";

import Link from "next/link";
import {
  Package,
  Wallet,
  Heart,
  Star,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatCard, StatusBadge, toneClasses } from "@/components/dashboard/ui";
import { PaymentHistory } from "@/components/dashboard/payment-history";
import { loadListings, loadMyOrders, loadUserOverview } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useAuthSession } from "@/lib/use-auth-session";

const quickActions = [
  { href: "/listings", label: "Browse marketplace", desc: "Discover verified pre-owned goods", icon: ShoppingBag, tone: "emerald" as const },
  { href: "/dashboard/user/orders", label: "Track your orders", desc: "See status and delivery updates", icon: Package, tone: "cyan" as const },
  { href: "/dashboard/user/reviews", label: "Reviews you gave", desc: "Manage your ratings and feedback", icon: Star, tone: "amber" as const },
  { href: "/categories", label: "Explore categories", desc: "Shop by what you need", icon: Sparkles, tone: "violet" as const },
];

export default function UserDashboardPage() {
  const session = useAuthSession();
  const overviewResource = useApiResource((signal) => loadUserOverview(signal), []);
  const ordersResource = useApiResource((signal) => loadMyOrders(signal), []);
  const listingsResource = useApiResource(
    (signal) => loadListings({ limit: 4 }, signal),
    []
  );

  const overview = overviewResource.data;
  const recentOrders = (ordersResource.data?.items || []).slice(0, 3);
  const recommended = (listingsResource.data?.items || []).slice(0, 4);

  if (overviewResource.loading) return <LoadingState />;
  if (overviewResource.error) {
    return <ErrorState message={overviewResource.error} onRetry={overviewResource.reload} />;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title={`Welcome back, ${session?.name?.split(" ")[0] || "Buyer"}`}
        description="Here's a snapshot of your buying activity on Bechedaw."
        action={{ href: "/listings", label: "Browse listings" }}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total orders" value={String(overview?.totalOrders ?? 0)} note="Across all categories" icon={Package} tone="emerald" />
        <StatCard label="Total spent" value={formatBDT(overview?.totalSpent)} note="From your orders" icon={Wallet} tone="cyan" />
        <StatCard label="Wishlist items" value={String(overview?.wishlistCount ?? 0)} note="Saved for later" icon={Heart} tone="rose" />
        <StatCard label="Reviews given" value={String(overview?.recentReviews?.length ?? 0)} note="Recent feedback" icon={Star} tone="amber" />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="font-semibold text-slate-900">Recent orders</h2>
                <p className="mt-0.5 text-xs text-slate-500">Your latest purchases</p>
              </div>
              <Link href="/dashboard/user/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {recentOrders.length === 0 && (
                <p className="px-5 py-8 text-center text-sm text-slate-500">No orders yet. Browse listings to place your first order.</p>
              )}
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center gap-4 px-5 py-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={order.listingImage} alt="" className="h-14 w-14 flex-none rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{order.listingTitle}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {order.id} Â· {formatDate(order.date)} Â· {order.sellerName}
                    </p>
                  </div>
                  <div className="hidden sm:block">
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="w-24 flex-none text-right text-sm font-semibold text-slate-900">
                    {formatBDT(order.amount)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900">Quick actions</h2>
            <p className="mt-0.5 text-xs text-slate-500">Pick up where you left off</p>
            <div className="mt-4 space-y-2">
              {quickActions.map((a) => {
                const Icon = a.icon;
                return (
                  <Link
                    key={a.href}
                    href={a.href}
                    className="group flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-emerald-200 hover:bg-emerald-50/50"
                  >
                    <span className={`inline-flex h-9 w-9 flex-none items-center justify-center rounded-lg ${toneClasses[a.tone]}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">{a.label}</p>
                      <p className="truncate text-xs text-slate-500">{a.desc}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 flex-none text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-emerald-500" />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recommended for you</h2>
            <p className="mt-1 text-sm text-slate-600">Popular verified picks from the marketplace</p>
          </div>
          <Link href="/listings" className="hidden items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800 sm:inline-flex">
            See more <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {recommended.map((listing) => (
            <Link
              key={listing.id}
              href={`/listings/${listing.id}`}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={listing.images[0]} alt={listing.title} className="h-36 w-full object-cover" />
              <div className="p-4">
                <p className="truncate text-sm font-semibold text-slate-900">{listing.title}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="font-bold text-emerald-700">{formatBDT(listing.price)}</p>
                  <span className="text-xs text-slate-400">{listing.views} views</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <PaymentHistory scope="buyer" />
      </div>
    </div>
  );
}

