"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Check,
  Clock,
  Mail,
  User,
  Store,
  Search,
  ChevronLeft,
  ChevronRight,
  Ban,
  CheckCircle2,
  Eye,
  X,
  Package,
  ShoppingBag,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadAdminUsers, loadListings, loadSellerApplications } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import type { AdminUser, SellerApplication } from "@/lib/types";

const tabs = ["All", "Pending", "Approved", "Rejected"] as const;
const PAGE_SIZE = 6;

export default function AdminSellersPage() {
  const toast = useToast();
  const [active, setActive] = useState<(typeof tabs)[number]>("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState("");
  const [confirm, setConfirm] = useState<{ app: SellerApplication; decision: "approve" | "reject" } | null>(null);
  const [confirmSeller, setConfirmSeller] = useState<AdminUser | null>(null);
  const [detailSeller, setDetailSeller] = useState<AdminUser | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [sellerListings, setSellerListings] = useState<any[]>([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const resource = useApiResource((signal) => loadSellerApplications(signal), []);
  const sellersResource = useApiResource((signal) => loadAdminUsers({ role: "seller", limit: 50 }, signal), []);
  const applications = useMemo(() => resource.data || [], [resource.data]);
  const sellers = useMemo(() => sellersResource.data?.items || [], [sellersResource.data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter(
      (a) =>
        (active === "All" || a.status.toLowerCase() === active.toLowerCase()) &&
        (!q || a.businessName.toLowerCase().includes(q) || a.userName.toLowerCase().includes(q))
    );
  }, [applications, active, query]);

  useEffect(() => { setPage(1); }, [active, query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openSellerDetail = async (s: AdminUser) => {
    setDetailSeller(s);
    setDetail(null);
    setSellerListings([]);
    setDetailLoading(true);
    try {
      const [userData, listingData] = await Promise.all([
        apiFetch<any>(`/api/v1/users/${encodeURIComponent(s.id)}`),
        loadListings({ sellerId: s.id, limit: 50 }).catch(() => null),
      ]);
      setDetail(userData);
      setSellerListings(listingData?.items || []);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to load seller details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const doToggleSeller = async () => {
    if (!confirmSeller) return;
    const s = confirmSeller;
    setBusyId(s.id);
    try {
      await apiFetch(`/api/v1/users/${encodeURIComponent(s.id)}/ban`, {
        method: "PATCH",
        body: { isBanned: s.status === "active" },
      });
      toast.success(s.status === "active" ? "Seller suspended." : "Seller reactivated.");
      setConfirmSeller(null);
      sellersResource.reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update seller status.");
    } finally {
      setBusyId("");
    }
  };

  const doDecide = async () => {
    if (!confirm) return;
    const { app, decision } = confirm;
    setBusyId(app.id);
    try {
      await apiFetch(`/api/v1/seller-applications/${encodeURIComponent(app.id)}/${decision}`, { method: "PATCH" });
      toast.success(decision === "approve" ? "Seller approved." : "Seller application rejected.");
      setConfirm(null);
      resource.reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update application.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Sellers"
        description="Review and approve sellers before they can list on Bechedaw."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-sm text-amber-700">Pending review</p>
          <p className="mt-2 text-2xl font-bold text-amber-900">{applications.filter((a) => a.status === "pending").length}</p>
          <p className="mt-2 flex items-center gap-1 text-xs text-amber-700"><Clock className="h-3.5 w-3.5" /> Awaiting decision</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm text-emerald-700">Approved</p>
          <p className="mt-2 text-2xl font-bold text-emerald-900">{applications.filter((a) => a.status === "approved").length}</p>
          <p className="mt-2 text-xs text-emerald-700">Can list items</p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <p className="text-sm text-rose-700">Rejected</p>
          <p className="mt-2 text-2xl font-bold text-rose-900">{applications.filter((a) => a.status === "rejected").length}</p>
          <p className="mt-2 text-xs text-rose-700">Did not meet guidelines</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setActive(t)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                active === t
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t} <span className="ml-1 opacity-60">{applications.filter((a) => t === "All" || a.status.toLowerCase() === t.toLowerCase()).length}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input id="field-query" name="query" aria-label="query" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search applications..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
        </div>
      </div>

      {resource.loading && <div className="mt-6"><LoadingState label="Loading seller applications..." /></div>}
      {resource.error && <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div>}

      <div className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">Approved sellers</h2>
        <p className="mt-1 text-sm text-slate-500">Suspend accounts or inspect their listings and sales.</p>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {sellersResource.loading && <div className="p-6"><LoadingState label="Loading sellers..." /></div>}
          {sellersResource.error && <div className="p-6"><ErrorState message={sellersResource.error} onRetry={sellersResource.reload} /></div>}
          {!sellersResource.loading && !sellersResource.error && sellers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Seller</th>
                    <th className="px-5 py-3 font-semibold">Business</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Sales</th>
                    <th className="px-5 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sellers.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-900">{s.name}</p>
                        <p className="text-xs text-slate-500">{s.email}</p>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{s.businessName || "—"}</td>
                      <td className="px-5 py-3"><StatusBadge status={s.status} /></td>
                      <td className="px-5 py-3 text-slate-600">{s.orders}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button onClick={() => void openSellerDetail(s)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"><Eye className="h-3.5 w-3.5" /> View</button>
                          <button disabled={busyId === s.id} onClick={() => setConfirmSeller(s)} className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50 ${s.status === "active" ? "border-rose-200 text-rose-600 hover:bg-rose-50" : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"}`}>
                            {s.status === "active" ? <Ban className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                            {s.status === "active" ? "Suspend" : "Activate"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : !sellersResource.loading && !sellersResource.error ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">No approved sellers yet.</div>
          ) : null}
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {!resource.loading && !resource.error && paged.length > 0 ? (
          paged.map((app) => (
            <div key={app.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
                    <Store className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-slate-900">{app.businessName}</h2>
                      <StatusBadge status={app.status} />
                    </div>
                    {app.businessDescription && <p className="mt-1 text-sm text-slate-600">{app.businessDescription}</p>}
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {app.userName}</span>
                      {app.email && <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {app.email}</span>}
                      <span>Submitted {formatDate(app.submittedAt)}</span>
                    </div>
                  </div>
                </div>

                {app.status === "pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <button disabled={busyId === app.id} onClick={() => setConfirm({ app, decision: "approve" })} className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
                      <Check className="h-4 w-4" /> Approve
                    </button>
                    <button disabled={busyId === app.id} onClick={() => setConfirm({ app, decision: "reject" })} className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50">
                      <X className="h-4 w-4" /> Reject
                    </button>
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">Decision recorded</span>
                )}
              </div>
            </div>
          ))
        ) : !resource.loading && !resource.error ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <BadgeCheck className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-4 text-lg font-semibold text-slate-900">No applications here</p>
            <p className="mt-2 text-sm text-slate-600">Try a different status filter or search term.</p>
          </div>
        ) : null}
      </div>

      {!resource.loading && !resource.error && totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
          <p className="text-sm text-slate-500">Page {page} of {totalPages}</p>
          <div className="flex items-center gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"><ChevronLeft className="h-4 w-4" /> Prev</button>
            <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Next <ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {detailSeller && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => setDetailSeller(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{detailSeller.businessName || detailSeller.name}</h3>
                <p className="text-sm text-slate-500">{detailSeller.name} · {detailSeller.email}</p>
              </div>
              <button onClick={() => setDetailSeller(null)} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-5 w-5" /></button>
            </div>
            {detailLoading && <div className="mt-5"><LoadingState label="Loading seller details..." /></div>}
            {detail && (
              <div className="mt-5 space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Listings</p><p className="mt-1 text-xl font-bold text-slate-900">{detail.stats?.listings ?? 0}</p></div>
                  <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Orders received</p><p className="mt-1 text-xl font-bold text-slate-900">{detail.stats?.ordersReceived ?? 0}</p></div>
                  <div className="rounded-xl bg-slate-50 p-3"><p className="text-xs text-slate-500">Revenue</p><p className="mt-1 text-xl font-bold text-emerald-700">{formatBDT(detail.stats?.revenue ?? 0)}</p></div>
                </div>
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Package className="h-4 w-4" /> Listings</h4>
                  {sellerListings.length === 0 ? <p className="mt-2 text-sm text-slate-500">No active listings.</p> : (
                    <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {sellerListings.map((l) => (
                        <li key={l.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                          <span className="truncate">{l.title}</span>
                          <span className="font-semibold">{formatBDT(l.price)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><ShoppingBag className="h-4 w-4" /> Recent sales</h4>
                  {(detail.recentSales || []).length === 0 ? <p className="mt-2 text-sm text-slate-500">No sales yet.</p> : (
                    <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {detail.recentSales.map((o: any) => (
                        <li key={o._id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                          <span className="truncate">{o.listingId?.title || "Sale"} · {o.buyerId?.name || "Buyer"} · {o.status}</span>
                          <span className="font-semibold">{formatBDT(o.amount ?? 0)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmSeller}
        title={confirmSeller?.status === "active" ? "Suspend this seller?" : "Reactivate this seller?"}
        description={confirmSeller ? `${confirmSeller.businessName || confirmSeller.name} will be ${confirmSeller.status === "active" ? "suspended and unable to sell" : "reactivated"}.` : undefined}
        confirmLabel={confirmSeller?.status === "active" ? "Suspend seller" : "Reactivate seller"}
        danger={confirmSeller?.status === "active"}
        busy={!!busyId}
        onCancel={() => !busyId && setConfirmSeller(null)}
        onConfirm={doToggleSeller}
      />

      <ConfirmDialog
        open={!!confirm}
        title={confirm?.decision === "approve" ? "Approve this seller?" : "Reject this seller application?"}
        description={confirm ? `${confirm.app.businessName} (${confirm.app.userName}) will be ${confirm.decision === "approve" ? "approved to list products" : "rejected and notified"}.` : undefined}
        confirmLabel={confirm?.decision === "approve" ? "Approve seller" : "Reject application"}
        danger={confirm?.decision === "reject"}
        busy={!!busyId}
        onCancel={() => !busyId && setConfirm(null)}
        onConfirm={doDecide}
      />
    </div>
  );
}
