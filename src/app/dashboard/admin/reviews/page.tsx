"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { adaptReview, type RawReview } from "@/lib/adapters";
import type { Paginated } from "@/lib/api";

export default function AdminReviewsPage() {
  const toast = useToast();
  const resource = useApiResource(async (signal) => {
    const data = await apiFetch<Paginated<RawReview>>("/api/v1/reviews/admin/all?limit=50", { signal });
    return { items: (data.items || []).map(adaptReview), pagination: data.pagination };
  }, []);
  const items = useMemo(() => resource.data?.items || [], [resource.data]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const doDelete = async () => {
    if (!deleteId) return; setBusy(true);
    try { await apiFetch(`/api/v1/reviews/${encodeURIComponent(deleteId)}`, { method: "DELETE" }); toast.success("Review deleted."); setDeleteId(null); resource.reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not delete review."); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader eyebrow="Admin dashboard" title="Reviews" description="Monitor and moderate marketplace reviews." />
      {resource.loading && <LoadingState label="Loading reviews..." />}
      {resource.error && <ErrorState message={resource.error} onRetry={resource.reload} />}
      <div className="space-y-4">
        {!resource.loading && !resource.error && items.map((r) => (
          <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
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
        {!resource.loading && !resource.error && items.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><Star className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-4 font-semibold text-slate-900">No reviews found</p></div>}
      </div>
      <ConfirmDialog open={!!deleteId} title="Delete this review?" description="This will permanently remove the review." confirmLabel="Delete review" busy={busy} onCancel={()=>setDeleteId(null)} onConfirm={doDelete} />
    </div>
  );
}
