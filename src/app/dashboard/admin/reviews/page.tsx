"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Star, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { adaptReview, type RawReview } from "@/lib/adapters";
import type { Paginated } from "@/lib/api";

const PAGE_SIZE = 6;

export default function AdminReviewsPage() {
  const toast = useToast();
  const resource = useApiResource(async (signal) => {
    const data = await apiFetch<Paginated<RawReview>>("/api/v1/reviews/admin/all?limit=100", { signal });
    return { items: (data.items || []).map(adaptReview), pagination: data.pagination };
  }, []);
  const items = useMemo(() => resource.data?.items || [], [resource.data]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (r) =>
        !q ||
        r.buyerName.toLowerCase().includes(q) ||
        r.listingId.toLowerCase().includes(q) ||
        (r.comment || "").toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => { setPage(1); }, [query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const doDelete = async () => {
    if (!deleteId) return; setBusy(true);
    try {
      // Contract: DELETE /reviews/admin/:id (admin)
      await apiFetch(`/api/v1/reviews/admin/${encodeURIComponent(deleteId)}`, { method: "DELETE" });
      toast.success("Review deleted.");
      setDeleteId(null);
      resource.reload();
    }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not delete review."); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader eyebrow="Admin dashboard" title="Reviews" description="Monitor and moderate marketplace reviews." />

      <div className="relative w-full lg:w-80">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search reviews..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
      </div>

      {resource.loading && <div className="mt-6"><LoadingState label="Loading reviews..." /></div>}
      {resource.error && <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div>}
      <div className="mt-6 space-y-4">
        {!resource.loading && !resource.error && paged.map((r) => (
          <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-slate-900">{r.buyerName}</p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700"><Star className="h-3.5 w-3.5 fill-current" /> {r.rating}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">Listing: <Link className="text-emerald-700 hover:text-emerald-800" href={`/listings/${r.listingId}`}>{r.listingId}</Link> · {formatDate(r.createdAt)}</p>
                {r.comment && <p className="mt-3 text-sm leading-6 text-slate-700">{r.comment}</p>}
              </div>
              <button onClick={() => setDeleteId(r.id)} className="inline-flex items-center gap-2 self-start rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Delete</button>
            </div>
          </div>
        ))}
        {!resource.loading && !resource.error && paged.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><Star className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-4 font-semibold text-slate-900">No reviews found</p></div>}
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
      <ConfirmDialog open={!!deleteId} title="Delete this review?" description="This will permanently remove the review." confirmLabel="Delete review" busy={busy} onCancel={()=>setDeleteId(null)} onConfirm={doDelete} />
    </div>
  );
}
