"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ReceiptText } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { apiFetch } from "@/lib/api";
import { loadSellerOrders } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";
import type { Order } from "@/lib/types";

const statuses = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled"] as const;

function allowedNext(o: Order): string[] {
  // Contract: pending->confirmed happens ONLY after server-side payment verification.
  // unpaid pending -> cancelled (seller/buyer/admin). confirmed -> shipped (seller). shipped -> delivered (buyer or seller).
  if (o.status === "pending" && o.paymentStatus === "unpaid") return ["cancelled"];
  if (o.status === "confirmed") return ["shipped"];
  if (o.status === "shipped") return ["delivered"];
  return [];
}

export default function SellerSalesPage() {
  const toast = useToast();
  const [status, setStatus] = useState<(typeof statuses)[number]>("all");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState("");
  const [confirmCancel, setConfirmCancel] = useState<Order | null>(null);
  const resource = useApiResource((signal) => loadSellerOrders(status === "all" ? {} : { status }, signal), [status]);
  const items = useMemo(() => {
    const all = resource.data?.items || [];
    const s = q.trim().toLowerCase();
    return all.filter((o) => !s || o.id.toLowerCase().includes(s) || o.listingTitle.toLowerCase().includes(s) || o.buyerName.toLowerCase().includes(s));
  }, [resource.data, q]);

  const update = async (id: string, next: string) => {
    setBusy(id + next);
    try {
      await apiFetch(`/api/v1/orders/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status: next } });
      toast.success(`Order marked as ${next}.`);
      resource.reload();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not update order."); }
    finally { setBusy(""); }
  };

  return (
    <div>
      <PageHeader eyebrow="Seller dashboard" title="Sales / Orders" description="Manage incoming orders for your listings. Only valid status transitions are available." />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {statuses.map((s) => (
            <button key={s} onClick={() => setStatus(s)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${status===s?"bg-slate-900 text-white":"border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{s}</button>
          ))}
        </div>
        <div className="relative sm:w-72"><Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="field-q" name="q" aria-label="q" value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search orders..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
      </div>
      {resource.loading && <div className="mt-6"><LoadingState label="Loading sales..." /></div>}
      {resource.error && <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div>}
      <div className="mt-6 space-y-4">
        {!resource.loading && !resource.error && items.map((o) => (
          <div key={o.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900">{o.listingTitle}</p>
                  <StatusBadge status={o.status} />
                  <StatusBadge status={o.paymentStatus} />
                </div>
                <p className="mt-1 text-sm text-slate-600">Buyer: {o.buyerName} · {formatDate(o.date)}</p>
                <p className="mt-1 text-xs text-slate-500">Order ID: {o.id}</p>
                <p className="mt-3 text-lg font-bold text-slate-900">{formatBDT(o.amount)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href={`/listings/${o.listingId}`} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">View listing</Link>
                {allowedNext(o).map((ns) => (
                  ns === "cancelled" ? (
                    <button key={ns} disabled={!!busy} onClick={() => setConfirmCancel(o)} className="rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50">
                      Cancel order
                    </button>
                  ) : (
                    <button key={ns} disabled={!!busy} onClick={() => void update(o.id, ns)} className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50">
                      {busy===o.id+ns?"Updating...":`Mark ${ns}`}
                    </button>
                  )
                ))}
              </div>
            </div>
          </div>
        ))}
        {!resource.loading && !resource.error && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><ReceiptText className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-4 text-lg font-semibold text-slate-900">No sales found</p><p className="mt-2 text-sm text-slate-600">Orders for your listings will appear here.</p></div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmCancel}
        title="Cancel this order?"
        description={confirmCancel ? `Cancel \"${confirmCancel.listingTitle}\" for ${confirmCancel.buyerName}? This is only allowed for unpaid pending orders.` : undefined}
        confirmLabel="Cancel order"
        danger
        busy={!!confirmCancel && busy === confirmCancel.id + "cancelled"}
        onCancel={() => !busy && setConfirmCancel(null)}
        onConfirm={() => { if (confirmCancel) void update(confirmCancel.id, "cancelled").then(() => setConfirmCancel(null)); }}
      />
    </div>
  );
}
