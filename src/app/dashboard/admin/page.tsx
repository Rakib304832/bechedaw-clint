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
import { PaymentHistory } from "@/components/dashboard/payment-history";
import {
  loadAdminOverview,
  loadPendingListings,
  loadSellerApplications,
} from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

type TrendPoint = { _id: string; count: number };

function shortMonth(value: string) {
  const [year, month] = value.split("-").map(Number);
  if (!year || !month) return value;
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en-US", {
    month: "short",
    timeZone: "UTC",
  });
}

function TrendChart({
  title,
  subtitle,
  points,
  emptyLabel,
  accent = "emerald",
}: {
  title: string;
  subtitle: string;
  points: TrendPoint[];
  emptyLabel: string;
  accent?: "emerald" | "cyan";
}) {
  const max = Math.max(1, ...points.map((p) => p.count));
  const barClass =
    accent === "cyan"
      ? "bg-gradient-to-t from-cyan-600 to-cyan-300 hover:from-cyan-700 hover:to-cyan-400"
      : "bg-gradient-to-t from-emerald-500 to-emerald-300 hover:from-emerald-600 hover:to-emerald-400";

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${accent === "cyan" ? "bg-cyan-50 text-cyan-700" : "bg-emerald-50 text-emerald-700"}`}>
          <TrendingUp className="h-3.5 w-3.5" /> Live
        </span>
      </div>

      {points.length > 0 ? (
        <div className="mt-6 flex h-44 items-end gap-2 overflow-x-auto pb-1 sm:gap-4">
          {points.map((p) => (
            <div key={p._id} className="flex h-full min-w-[2.25rem] flex-1 flex-col items-center justify-end gap-2">
              <span className="text-[11px] font-semibold text-slate-500">{p.count}</span>
              <div
                className={`w-full max-w-12 rounded-t-lg transition-all ${barClass}`}
                style={{ height: `${Math.max(4, Math.round((p.count / max) * 100))}%` }}
                title={`${shortMonth(p._id)}: ${p.count}`}
              />
              <span className="text-xs font-medium text-slate-600">{shortMonth(p._id)}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">
          {emptyLabel}
        </p>
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const overviewResource = useApiResource((signal) => loadAdminOverview(signal), []);
  const pendingResource = useApiResource((signal) => loadPendingListings(signal), []);
  const appsResource = useApiResource((signal) => loadSellerApplications(signal), []);

  const overview = overviewResource.data;
  const pendingApps = (appsResource.data || []).filter((a) => a.status === "pending").slice(0, 3);
  const pendingListings = pendingResource.data?.length ?? 0;
  const totalUsers = overview
    ? (overview.users.user || 0) + (overview.users.seller || 0) + (overview.users.admin || 0)
    : 0;
  const totalSellers = overview ? overview.users.seller || 0 : 0;
  const totalListings = overview
    ? Object.values(overview.listings || {}).reduce((sum, n) => sum + (Number(n) || 0), 0)
    : 0;
  const totalOrders = overview
    ? Object.values(overview.orders || {}).reduce((sum, n) => sum + (Number(n) || 0), 0)
    : 0;

  if (overviewResource.loading) {
    return (
      <div>
        <LoadingState label="Loading admin overview..." />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          ))}
        </div>
      </div>
    );
  }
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total users" value={totalUsers.toLocaleString("en-BD")} note="All registered accounts" icon={Users} tone="emerald" />
        <StatCard label="Sellers" value={totalSellers.toLocaleString("en-BD")} note={`${overview?.sellers.approved ?? 0} approved`} icon={Store} tone="cyan" />
        <StatCard label="Listings" value={totalListings.toLocaleString("en-BD")} note={`${pendingListings} pending review`} icon={ClipboardCheck} tone="amber" />
        <StatCard label="Orders" value={totalOrders.toLocaleString("en-BD")} note={`${overview?.orders.delivered ?? 0} delivered`} icon={ShoppingCart} tone="sky" />
        <StatCard label="Revenue" value={formatBDT(overview?.revenue.totalRevenue)} note={`${overview?.revenue.paidOrders ?? 0} paid orders`} icon={Wallet} tone="violet" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <TrendChart
          title="Monthly listings"
          subtitle="New listings posted by month (live aggregation)"
          points={overview?.monthlyListingTrend || []}
          emptyLabel="No listing activity recorded yet."
        />
        <TrendChart
          title="Monthly orders"
          subtitle="Orders placed by month (live aggregation)"
          points={overview?.monthlyOrderTrend || []}
          emptyLabel="No order activity recorded yet."
          accent="cyan"
        />
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">Moderation queue</h2>
            <p className="mt-0.5 text-xs text-slate-500">Needs your attention</p>
          </div>
          <Shield className="h-5 w-5 text-emerald-600" />
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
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
          {pendingApps.length === 0 && <p className="text-sm text-slate-500">No pending seller applications.</p>}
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

      <div className="mt-8">
        <PaymentHistory scope="admin" />
      </div>
    </div>
  );
}
