"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BadgeCheck,
  Check,
  X,
  Clock,
  Mail,
  User,
  Store,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadSellerApplications } from "@/lib/api-loaders";
import { formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import type { SellerApplication } from "@/lib/types";

const tabs = ["All", "Pending", "Approved", "Rejected"] as const;
const PAGE_SIZE = 6;

export default function AdminSellersPage() {
  const toast = useToast();
  const [active, setActive] = useState<(typeof tabs)[number]>("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState("");
  const [confirm, setConfirm] = useState<{ app: SellerApplication; decision: "approve" | "reject" } | null>(null);
  const resource = useApiResource((signal) => loadSellerApplications(signal), []);
  const applications = useMemo(() => resource.data || [], [resource.data]);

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
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search applications..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
        </div>
      </div>

      {resource.loading && <div className="mt-6"><LoadingState label="Loading seller applications..." /></div>}
      {resource.error && <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div>}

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
