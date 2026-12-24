"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Package,
  Search,
  ChevronRight,
  Star,
  MapPin,
  CreditCard,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { loadMyOrders } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

const tabs = ["All", "Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"] as const;

export default function UserOrdersPage() {
  const [active, setActive] = useState<(typeof tabs)[number]>("All");
  const [query, setQuery] = useState("");
  const resource = useApiResource((signal) => loadMyOrders(signal), []);
  const allOrders = useMemo(() => resource.data || [], [resource.data]);

  const orders = useMemo(() => {
    return allOrders.filter((o) => {
      const matchesTab = active === "All" || o.status.toLowerCase() === active.toLowerCase();
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.listingTitle.toLowerCase().includes(q) ||
        o.sellerName.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [allOrders, active, query]);

  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title="My orders"
        description="Track purchases, check payment status, and leave reviews."
        action={{ href: "/listings", label: "Shop more" }}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap gap-2">
          {tabs.map((t) => {
            const count =
              t === "All"
                ? allOrders.length
                : allOrders.filter((o) => o.status.toLowerCase() === t.toLowerCase()).length;
            return (
              <button
                key={t}
                onClick={() => setActive(t)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active === t
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {t}
                <span className={`rounded-full px-1.5 py-0.5 text-[11px] ${active === t ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search orders..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {resource.loading && <LoadingState label="Loading orders…" />}
        {resource.error && <ErrorState message={resource.error} onRetry={resource.reload} />}
        {!resource.loading && !resource.error && orders.length > 0 ? (
          orders.map((order) => (
            <div key={order.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">{order.id}</span>
                  <span>Placed {formatDate(order.date)}</span>
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {order.sellerName}</span>
                </div>
                <StatusBadge status={order.status} />
              </div>

              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={order.listingImage} alt="" className="h-24 w-24 flex-none rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <Link href="/listings" className="text-base font-semibold text-slate-900 hover:text-emerald-700">
                    {order.listingTitle}
                  </Link>
                  <p className="mt-1 text-sm text-slate-500">Sold by {order.sellerName}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      <CreditCard className="h-3.5 w-3.5" /> Payment:{" "}
                      <span className={order.paymentStatus === "paid" ? "text-emerald-700" : "text-amber-700"}>
                        {order.paymentStatus}
                      </span>
                    </span>
                    {order.status === "delivered" && (
                      <Link href="/dashboard/user/reviews" className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100">
                        <Star className="h-3.5 w-3.5" /> Leave a review
                      </Link>
                    )}
                  </div>
                </div>
                <div className="flex flex-none items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="text-xl font-bold text-slate-900">{formatBDT(order.amount)}</p>
                  <button className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
                    View details <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <Package className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-4 text-lg font-semibold text-slate-900">No orders found</p>
            <p className="mt-2 text-sm text-slate-600">Try a different filter or search term.</p>
            <Link href="/listings" className="mt-5 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
              Browse listings
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
