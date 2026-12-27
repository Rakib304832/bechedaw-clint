"use client";
import { useEffect, useMemo, useState } from "react";
import { Search, CreditCard, ChevronLeft, ChevronRight } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { loadAdminPayments } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

const statuses = ["all","initiated","paid","failed","cancelled","refunded"] as const;

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState<(typeof statuses)[number]>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const resource = useApiResource(
    (signal) => loadAdminPayments({ status: status === "all" ? undefined : status, page, limit: 10 }, signal),
    [status, page]
  );
  useEffect(() => { setPage(1); }, [status, q]);
  const items = useMemo(() => {
    const all = resource.data?.items || [];
    const s = q.trim().toLowerCase();
    return all.filter((p) => !s || p.id.toLowerCase().includes(s) || p.orderId.toLowerCase().includes(s) || p.provider.toLowerCase().includes(s) || p.transactionId.toLowerCase().includes(s));
  }, [resource.data, q]);
  const total = resource.data?.pagination.total ?? items.length;
  const totalPages = resource.data?.pagination.totalPages ?? 1;

  return (
    <div>
      <PageHeader eyebrow="Admin dashboard" title="Transactions" description="Payment records from the backend (Stripe/SSLCommerz)." />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">{statuses.map((s)=>(<button key={s} onClick={()=>setStatus(s)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${status===s?"bg-slate-900 text-white":"border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"}`}>{s}</button>))}</div>
        <div className="relative w-full lg:w-72"><Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="field-q" name="q" aria-label="q" value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search transactions..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
      </div>
      {resource.loading && <div className="mt-6"><LoadingState label="Loading transactions..." /></div>}
      {resource.error && <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div>}
      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3 font-semibold">Transaction</th><th className="px-5 py-3 font-semibold">Order</th><th className="px-5 py-3 font-semibold">Buyer</th><th className="px-5 py-3 font-semibold">Seller</th><th className="px-5 py-3 font-semibold">Method</th><th className="px-5 py-3 font-semibold">Amount</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 font-semibold">Date</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {!resource.loading && !resource.error && items.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-4"><p className="font-medium text-slate-900">{p.transactionId || p.id}</p><p className="text-xs text-slate-500">{p.id}</p></td>
                  <td className="px-5 py-4 text-slate-600">{p.orderId}</td>
                  <td className="px-5 py-4 text-slate-600">{p.buyerName || "—"}</td>
                  <td className="px-5 py-4 text-slate-600">{p.sellerName || "—"}</td>
                  <td className="px-5 py-4 capitalize text-slate-600">{p.provider}</td>
                  <td className="px-5 py-4 font-semibold text-slate-900">{formatBDT(p.amount)} <span className="text-xs font-normal text-slate-400">{p.currency}</span></td>
                  <td className="px-5 py-4"><StatusBadge status={p.status} /></td>
                  <td className="px-5 py-4 text-slate-500">{formatDate(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!resource.loading && !resource.error && items.length === 0 && <div className="px-6 py-16 text-center"><CreditCard className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-4 font-semibold text-slate-900">No transactions found</p></div>}
        {!resource.loading && !resource.error && totalPages > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
            <p className="text-sm text-slate-500">{total} transactions · Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"><ChevronLeft className="h-4 w-4" /> Prev</button>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Next <ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
