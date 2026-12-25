"use client";
import Link from "next/link";
import { useMemo } from "react";
import { ShoppingCart, CreditCard } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { loadMyOrders } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

export default function SellerPurchasesPage() {
  const resource = useApiResource((signal) => loadMyOrders({}, signal), []);
  const orders = useMemo(() => resource.data?.items || [], [resource.data]);
  return (
    <div>
      <PageHeader eyebrow="Seller dashboard" title="My purchases" description="Orders you placed as a buyer (sellers can also buy on Bechedaw)." action={{ href: "/listings", label: "Browse listings" }} />
      {resource.loading && <LoadingState label="Loading purchases..." />}
      {resource.error && <ErrorState message={resource.error} onRetry={resource.reload} />}
      <div className="space-y-4">
        {!resource.loading && !resource.error && orders.map((o) => (
          <div key={o.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={o.listingImage} alt="" className="h-20 w-20 rounded-xl object-cover" />
            <div className="min-w-0 flex-1">
              <Link href={`/dashboard/user/orders/${o.id}`} className="font-semibold text-slate-900 hover:text-emerald-700">{o.listingTitle}</Link>
              <p className="mt-1 text-sm text-slate-500">Seller: {o.sellerName} · {formatDate(o.date)}</p>
              <div className="mt-2 flex gap-2"><StatusBadge status={o.status} /><StatusBadge status={o.paymentStatus} /></div>
            </div>
            <div className="flex items-center gap-3">
              <p className="text-lg font-bold text-slate-900">{formatBDT(o.amount)}</p>
              {o.paymentStatus !== "paid" && o.status !== "cancelled" && <Link href={`/dashboard/user/orders/${o.id}?pay=1`} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"><CreditCard className="h-4 w-4" /> Pay</Link>}
              <Link href={`/dashboard/user/orders/${o.id}`} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Details</Link>
            </div>
          </div>
        ))}
        {!resource.loading && !resource.error && orders.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><ShoppingCart className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-4 text-lg font-semibold text-slate-900">No purchases yet</p></div>
        )}
      </div>
    </div>
  );
}
