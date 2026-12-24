"use client";

import Link from "next/link";
import {
  Users,
  Store,
  ClipboardCheck,
  Wallet,
  ShoppingCart,
  Clock,
  ArrowRight,
  Shield,
  ChevronRight,
  TrendingUp,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatCard, StatusBadge } from "@/components/dashboard/ui";
import {
  loadAdminOverview,
  loadPendingListings,
  loadSellerApplications,
} from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

function shortMonth(value: string) {
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) return value;
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en-US", {
    month: "short",
    timeZone: "UTC",
  });
}

export default function AdminDashboardPage() {
  const overviewResource = useApiResource((signal) => loadAdminOverview(signal), []);
  const pendingResource = useApiResource((signal) => loadPendingListings(signal), []);
  const appsResource = useApiResource((signal) => loadSellerApplications(signal), []);

  const overview = overviewResource.data;
  const monthlyActivity = (overview?.monthlyOrderTrend || []).map((m) => ({
    month: shortMonth(m._id),
    orders: m.count,
  }));
  const maxOrders = Math.max(1, ...monthlyActivity.map((m) => m.orders));
  const pendingApps = (appsResource.data || [])
    .filter((a) => a.status === "pending")
    .slice(0, 3);
  const pendingListings = pendingResource.data?.length ?? 0;
  const totalUsers = overview
    ? overview.users.user + overview.users.seller + overview.users.admin
    : 0;
  const totalListings = overview
    ? overview.listings.approved + overview.listings.sold + pendingListings
    : 0;

  if (overviewResource.loading) return <LoadingState />;
  if (overviewResource.error) {
    return <ErrorState message={overviewResource.error} onRetry={overviewResource.reload} />;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Platform overview"
        description="Monitor marketplace health, revenue, and moderation queues."
        action={{ href: "/dashboard/admin/listings", label: "Moderate listings" }}
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total users" value={totalUsers.toLocaleString("en-BD")} note="Buyers, sellers & admins" icon={Users} tone="emerald" />
        <StatCard label="Total listings" value={totalListings.toLocaleString("en-BD")} note="Across all categories" icon={Store} tone="cyan" />
        <StatCard label="Pending listings" value={String(pendingListings)} note="Awaiting moderation" icon={ClipboardCheck} tone="amber" />
        <StatCard label="Total revenue" value={formatBDT(overview?.revenue.totalRevenue)} note="From paid orders" icon={Wallet} tone="violet" />
        <StatCard label="Delivered orders" value={String(overview?.orders.delivered ?? 0)} note="Completed transactions" icon={ShoppingCart} tone="sky" />
        <StatCard label="Seller applications" value={String(overview?.sellers.pending ?? 0)} note="Awaiting review" icon={Clock} tone="rose" />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-900">Marketplace activity</h2>
              <p className="mt-0.5 text-xs text-slate-500">Orders placed by month (live aggregation)</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <TrendingUp className="h-3.5 w-3.5" /> Live
            </span>
          </div>

          {monthlyActivity.length > 0 ? (
            <div className="mt-8 flex h-48 items-end gap-3 sm:gap-5">
              {monthlyActivity.map((m) => (
                <div key={m.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="text-[11px] font-semibold text-slate-500">{m.orders}</span>
                  <div
                    className="w-full max-w-12 rounded-t-lg bg-gradient-to-t from-emerald-500 to-emerald-300 transition-all hover:from-emerald-600 hover:to-emerald-400"
                    style={{ height: `${Math.round((m.orders / maxOrders) * 100)}%` }}
                    title={`${m.month}: ${m.orders} orders`}
                  />
                  <span className="text-xs font-medium text-slate-600">{m.month}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-10 rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
              No order activity recorded yet.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-slate-900">Moderation queue</h2>
              <p className="mt-0.5 text-xs text-slate-500">Needs your attention</p>
            </div>
            <Shield className="h-5 w-5 text-emerald-600" />
          </div>

          <div className="mt-5 space-y-3">
            <Link href="/dashboard/admin/listings" className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 transition hover:bg-amber-100">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-amber-100 text-amber-700"><ClipboardCheck className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-amber-900">{pendingListings} pending listings</p>
                <p className="text-xs text-amber-700">Review before they go live</p>
              </div>
              <ChevronRight className="h-4 w-4 text-amber-500" />
            </Link>
            <Link href="/dashboard/admin/sellers" className="flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 p-3 transition hover:bg-sky-100">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-sky-100 text-sky-700"><Clock className="h-4 w-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-sky-900">{overview?.sellers.pending ?? 0} seller applications</p>
                <p className="text-xs text-sky-700">Approve verified sellers</p>
              </div>
              <ChevronRight className="h-4 w-4 text-sky-500" />
            </Link>
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-400">Recent applications</p>
          <div className="mt-3 space-y-3">
            {pendingApps.length === 0 && (
              <p className="text-sm text-slate-500">No pending seller applications.</p>
            )}
            {pendingApps.map((app) => (
              <div key={app.id} className="flex items-center gap-3">
                <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                  {app.businessName.charAt(0)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{app.businessName}</p>
                  <p className="text-xs text-slate-500">{formatDate(app.submittedAt)}</p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
          <Link href="/dashboard/admin/sellers" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            Review all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
