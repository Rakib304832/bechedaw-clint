"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Trash2, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch, queryString, type Paginated } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { adaptReview, type RawReview } from "@/lib/adapters";

const PAGE_SIZE = 10;

export default function AdminReviewsPage() {
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [rating, setRating] = useState("");
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [rating]);

  // Contract: GET /reviews/admin/all PAGE (page, limit <= 50, search, rating).
  const resource = useApiResource(async (signal) => {
    const qs = queryString({
      page,
      limit: PAGE_SIZE,
      search: debouncedQuery || undefined,
      rating: rating || undefined,
    });
    const data = await apiFetch<Paginated<RawReview>>(`/api/v1/reviews/admin/all${qs}`, { signal });
    return { items: (data.items || []).map(adaptReview), pagination: data.pagination };
  }, [page, debouncedQuery, rating]);

  const items = resource.data?.items || [];
  const pagination = resource.data?.pagination;
  const total = pagination?.total ?? items.length;
  const totalPages = Math.max(1, pagination?.totalPages ?? 1);

  const doDelete = async () => {
    if (!deleteId) return;
    setBusy(true);
    try {
      // Contract: DELETE /reviews/admin/:id (admin)
      await apiFetch(`/api/v1/reviews/admin/${encodeURIComponent(deleteId)}`, { method: "DELETE" });
      toast.success("Review deleted.");
      setDeleteId(null);
      resource.reload();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete review.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader eyebrow="Admin dashboard" title="Reviews" description="Monitor and moderate marketplace reviews." />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full lg:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input id="field-query" name="query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search review comments..."
            aria-label="Search review comments"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
        <select id="field-filter-by-rating" name="filter-by-rating"
          aria-label="Filter by rating"
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-emerald-500"
        >
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>{value} stars</option>
          ))}
        </select>
      </div>

      {resource.loading && <div className="mt-6"><LoadingState label="Loading reviews..." /></div>}
      {resource.error && <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div>}
      <div className="mt-6 space-y-4">
        {!resource.loading && !resource.error && items.map((r) => (
          <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-slate-900">{r.buyerName}</p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700"><Star className="h-3.5 w-3.5 fill-current" /> {r.rating}</span>
                </div>
                <p className="mt-1 text-sm text-slate-500">Listing: <Link className="text-emerald-700 hover:text-emerald-800" href={`/listings/${r.listingId}`}>{r.listingTitle}</Link> &middot; {formatDate(r.createdAt)}</p>
                {r.comment && <p className="mt-3 text-sm leading-6 text-slate-700">{r.comment}</p>}
              </div>
              <button onClick={() => setDeleteId(r.id)} className="inline-flex items-center gap-2 self-start rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /> Delete</button>
            </div>
          </div>
        ))}
        {!resource.loading && !resource.error && items.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><Star className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-4 font-semibold text-slate-900">No reviews found</p></div>}
      </div>
      {!resource.loading && !resource.error && totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
          <p className="text-sm text-slate-500">{total} reviews &middot; Page {pagination?.page ?? page} of {totalPages}</p>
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
