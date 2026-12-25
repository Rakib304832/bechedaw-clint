"use client";

import { CreditCard } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { StatusBadge } from "@/components/dashboard/ui";
import { loadAdminPayments, loadMyPayments, loadSellerPayments } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

export function PaymentHistory({ scope }: { scope: "buyer" | "seller" | "admin" }) {
  const resource = useApiResource((signal) => {
    if (scope === "seller") return loadSellerPayments({ limit: 6 }, signal);
    if (scope === "admin") return loadAdminPayments({ limit: 6 }, signal);
    return loadMyPayments({ limit: 6 }, signal);
  }, [scope]);

  const payments = resource.data?.items || [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="flex items-center gap-2 font-semibold text-slate-900">
            <CreditCard className="h-4 w-4 text-emerald-600" /> Payment history
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">Verified gateway transactions from the backend</p>
        </div>
        {typeof resource.data?.pagination.total === "number" && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {resource.data.pagination.total} total
          </span>
        )}
      </div>

      {resource.loading && <div className="p-6"><LoadingState label="Loading payment history..." /></div>}
      {resource.error && <div className="p-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div>}

      {!resource.loading && !resource.error && payments.length === 0 && (
        <p className="px-5 py-8 text-center text-sm text-slate-500">No payment records yet.</p>
      )}

      {!resource.loading && !resource.error && payments.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Transaction</th>
                {scope !== "buyer" && <th className="px-5 py-3 font-semibold">Buyer</th>}
                {scope === "admin" && <th className="px-5 py-3 font-semibold">Seller</th>}
                <th className="px-5 py-3 font-semibold">Method</th>
                <th className="px-5 py-3 font-semibold">Amount</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-900">{p.transactionId || p.id}</p>
                    <p className="text-xs text-slate-500">Order: {p.orderId}</p>
                  </td>
                  {scope !== "buyer" && <td className="px-5 py-3 text-slate-600">{p.buyerName || "—"}</td>}
                  {scope === "admin" && <td className="px-5 py-3 text-slate-600">{p.sellerName || "—"}</td>}
                  <td className="px-5 py-3 capitalize text-slate-600">{p.provider}</td>
                  <td className="px-5 py-3 font-semibold text-slate-900">{formatBDT(p.amount)}</td>
                  <td className="px-5 py-3"><StatusBadge status={p.status} /></td>
                  <td className="px-5 py-3 text-slate-500">{formatDate(p.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
