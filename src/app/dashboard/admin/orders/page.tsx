"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, Package, ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { apiFetch } from "@/lib/api";
import { loadAdminOrders, loadAdminPayments, loadOrder } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import type { Order, Payment } from "@/lib/types";

const statuses = ["all","pending","confirmed","shipped","delivered","cancelled"] as const;

export default function AdminOrdersPage() {
  const toast = useToast();
  const [status, setStatus] = useState<(typeof statuses)[number]>("all");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [confirmRefund, setConfirmRefund] = useState<{ order: Order; payment: Payment } | null>(null);
  const [refunding, setRefunding] = useState(false);
  const [viewId, setViewId] = useState<string | null>(null);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState("");
  const resource = useApiResource(
    (signal) => loadAdminOrders({
      status: status === "all" ? undefined : status,
      paymentStatus: paymentStatus || undefined,
      dateFrom: dateFrom || undefined,
      dateTo: dateTo || undefined,
      page,
      limit: 10,
    }, signal),
    [status, paymentStatus, dateFrom, dateTo, page]
  );
  useEffect(() => { setPage(1); }, [status, paymentStatus, dateFrom, dateTo, q]);

  const startRefund = async (order: Order) => {
    try {
      const payments = await loadAdminPayments({ limit: 50 });
      const payment = payments.items.find((p) => p.orderId === order.id && p.status === "paid")
        || payments.items.find((p) => p.orderId === order.id);
      if (!payment) { toast.error("No payment record found for this order."); return; }
      setConfirmRefund({ order, payment });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to load payment record.");
    }
  };

  const doRefund = async () => {
    if (!confirmRefund) return;
    setRefunding(true);
    try {
      await apiFetch(`/api/v1/payments/${encodeURIComponent(confirmRefund.payment.id)}/refund`, { method: "POST" });
      toast.success("Refund recorded and order marked refunded.");
      setConfirmRefund(null);
      resource.reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to refund payment.");
    } finally {
      setRefunding(false);
    }
  };

  const openOrder = async (id: string) => {
    setViewId(id);
    setViewOrder(null);
    setViewError("");
    setViewLoading(true);
    try {
      const order = await loadOrder(id);
      if (!order) throw new Error("Order not found.");
      setViewOrder(order);
    } catch (err) {
      setViewError(err instanceof Error ? err.message : "Unable to load order.");
    } finally {
      setViewLoading(false);
    }
  };
  const items = useMemo(() => {
    const all = resource.data?.items || [];
    const s = q.trim().toLowerCase();
    return all.filter((o) => !s || o.id.toLowerCase().includes(s) || o.listingTitle.toLowerCase().includes(s) || o.buyerName.toLowerCase().includes(s) || o.sellerName.toLowerCase().includes(s));
  }, [resource.data, q]);
  const total = resource.data?.pagination.total ?? items.length;
  const totalPages = resource.data?.pagination.totalPages ?? 1;

  return (
    <div>
      <PageHeader eyebrow="Admin dashboard" title="Orders" description="View all marketplace orders and payment states." />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">{statuses.map((s)=>(<button key={s} onClick={()=>setStatus(s)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${status===s?"bg-slate-900 text-white":"border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{s}</button>))}</div>
        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
          <select id="field-filter-by-payment-status" name="filter-by-payment-status" aria-label="Filter by payment status" value={paymentStatus} onChange={(e)=>setPaymentStatus(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-emerald-500">
            <option value="">All payment states</option>
            <option value="unpaid">Unpaid</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
          <div className="flex gap-2">
            <input id="field-from-date" name="from-date" aria-label="From date" type="date" value={dateFrom} onChange={(e)=>setDateFrom(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500" />
            <input id="field-to-date" name="to-date" aria-label="To date" type="date" value={dateTo} onChange={(e)=>setDateTo(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500" />
          </div>
          <div className="relative w-full sm:w-64"><Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="field-q" name="q" aria-label="q" value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search orders..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
        </div>
      </div>
      {resource.loading && <div className="mt-6"><LoadingState label="Loading orders..." /></div>}
      {resource.error && <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div>}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3 font-semibold">Order</th><th className="px-5 py-3 font-semibold">Buyer</th><th className="px-5 py-3 font-semibold">Seller</th><th className="px-5 py-3 font-semibold">Amount</th><th className="px-5 py-3 font-semibold">Payment</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 font-semibold">Date</th><th className="px-5 py-3 text-right font-semibold">Details</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {!resource.loading && !resource.error && items.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4"><p className="font-medium text-slate-900">{o.listingTitle}</p><p className="text-xs text-slate-500">{o.id}</p></td>
                  <td className="px-5 py-4 text-slate-600">{o.buyerName}</td>
                  <td className="px-5 py-4 text-slate-600">{o.sellerName}</td>
                  <td className="px-5 py-4 font-semibold text-slate-900">{formatBDT(o.amount)}</td>
                  <td className="px-5 py-4"><StatusBadge status={o.paymentStatus} /></td>
                  <td className="px-5 py-4"><StatusBadge status={o.status} /></td>
                  <td className="px-5 py-4 text-slate-500">{formatDate(o.date)}</td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-3">
                      {o.paymentStatus === "paid" && o.status !== "refunded" && (
                        <button onClick={() => void startRefund(o)} className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"><RotateCcw className="h-3.5 w-3.5" /> Refund</button>
                      )}
                      <button onClick={() => void openOrder(o.id)} className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">View</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!resource.loading && !resource.error && items.length === 0 && <div className="px-6 py-16 text-center"><Package className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-4 font-semibold text-slate-900">No orders found</p></div>}
        {!resource.loading && !resource.error && totalPages > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
            <p className="text-sm text-slate-500">{total} orders · Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"><ChevronLeft className="h-4 w-4" /> Prev</button>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Next <ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}
      </div>
      <ConfirmDialog
        open={!!confirmRefund}
        title="Refund this payment?"
        description={confirmRefund ? `Refund ${formatBDT(confirmRefund.payment.amount)} for order ${confirmRefund.order.listingTitle} (${confirmRefund.payment.transactionId || confirmRefund.payment.id}). Stripe payments are refunded through the gateway; SSLCommerz payments are recorded for manual processing in the merchant panel.` : undefined}
        confirmLabel="Confirm refund"
        danger
        busy={refunding}
        onCancel={() => !refunding && setConfirmRefund(null)}
        onConfirm={doRefund}
      />

      {viewId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-lg font-semibold text-slate-900">Order details</p>
                <p className="text-xs text-slate-500">Admin view (GET /orders/:id)</p>
              </div>
              <button onClick={() => { setViewId(null); setViewOrder(null); setViewError(""); }} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-5">
              {viewLoading && <LoadingState label="Loading order..." />}
              {viewError && <ErrorState message={viewError} onRetry={() => void openOrder(viewId)} />}
              {viewOrder && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-900">{viewOrder.listingTitle}</p>
                      <p className="text-xs text-slate-500">Order ID: {viewOrder.id}</p>
                      <p className="mt-1 text-xs text-slate-500">Placed {formatDate(viewOrder.date)}</p>
                    </div>
                    <div className="flex items-center gap-2"><StatusBadge status={viewOrder.status} /><StatusBadge status={viewOrder.paymentStatus} /></div>
                  </div>
                  <div className="grid gap-3 text-sm sm:grid-cols-2">
                    <div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">Buyer</p><p className="font-medium text-slate-900">{viewOrder.buyerName}</p>{viewOrder.buyerEmail && <p className="text-xs text-slate-500">{viewOrder.buyerEmail}</p>}</div>
                    <div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">Seller</p><p className="font-medium text-slate-900">{viewOrder.sellerName}</p></div>
                    <div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">Amount</p><p className="font-semibold text-slate-900">{formatBDT(viewOrder.amount)}</p></div>
                    <div className="rounded-xl bg-slate-50 p-3"><p className="text-slate-500">Listing ID</p><p className="font-medium text-slate-900 break-all">{viewOrder.listingId || "—"}</p></div>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4">
                    <p className="text-sm font-semibold text-slate-900">Shipping address</p>
                    <p className="mt-2 text-sm text-slate-700">{viewOrder.shippingAddress?.fullName || "—"}</p>
                    <p className="text-sm text-slate-600">{viewOrder.shippingAddress?.phone || ""}</p>
                    <p className="text-sm text-slate-600">{[viewOrder.shippingAddress?.addressLine, viewOrder.shippingAddress?.city, viewOrder.shippingAddress?.postalCode, viewOrder.shippingAddress?.country].filter(Boolean).join(", ") || "—"}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
