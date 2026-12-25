"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, Check, X, Search, Eye, ChevronLeft, ChevronRight, Star, StarOff, Trash2 } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadListings, loadPendingListings } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { Listing } from "@/lib/types";

const tabs = ["Pending", "Approved", "All"] as const;
const PAGE_SIZE = 8;

export default function AdminListingsPage() {
  const toast = useToast();
  const [active, setActive] = useState<(typeof tabs)[number]>("Pending");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState("");
  const [confirm, setConfirm] = useState<{ listing: Listing; decision: "approve" | "reject" | "delete" } | null>(null);
  const [sort, setSort] = useState("newest");

  const pendingResource = useApiResource((signal) => loadPendingListings(signal), []);
  const approvedResource = useApiResource((signal) => loadListings({ limit: 50, sort }, signal), [sort]);

  const pending = useMemo(() => pendingResource.data || [], [pendingResource.data]);
  const approved = useMemo(() => approvedResource.data?.items || [], [approvedResource.data]);
  const items = useMemo(() => {
    const combined =
      active === "Pending" ? pending : active === "Approved" ? approved : [...pending, ...approved];
    const q = query.trim().toLowerCase();
    const filtered = combined.filter(
      (l) => !q || l.title.toLowerCase().includes(q) || l.sellerName.toLowerCase().includes(q)
    );
    const sorted = [...filtered];
    if (sort === "price_asc") sorted.sort((a, b) => a.price - b.price);
    else if (sort === "price_desc") sorted.sort((a, b) => b.price - a.price);
    else if (sort === "oldest") sorted.sort((a, b) => a.postedAt.localeCompare(b.postedAt));
    else if (sort === "popular") sorted.sort((a, b) => b.views - a.views);
    else sorted.sort((a, b) => b.postedAt.localeCompare(a.postedAt));
    return sorted;
  }, [active, pending, approved, query, sort]);

  useEffect(() => { setPage(1); }, [active, query]);
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const paged = items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const reloadAll = () => {
    pendingResource.reload();
    approvedResource.reload();
  };

  const doDecide = async () => {
    if (!confirm) return;
    const { listing, decision } = confirm;
    setBusyId(listing.id);
    try {
      if (decision === "delete") {
        await apiFetch(`/api/v1/listings/${encodeURIComponent(listing.id)}`, { method: "DELETE" });
        toast.success("Inappropriate listing removed.");
      } else {
        await apiFetch(`/api/v1/listings/${encodeURIComponent(listing.id)}/${decision}`, { method: "PATCH" });
        toast.success(decision === "approve" ? "Listing approved." : "Listing rejected.");
      }
      setConfirm(null);
      reloadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update listing.");
    } finally {
      setBusyId("");
    }
  };

  const doFeature = async (listing: Listing) => {
    setBusyId(listing.id);
    try {
      await apiFetch(`/api/v1/listings/${encodeURIComponent(listing.id)}/feature`, {
        method: "PATCH",
        body: { isFeatured: !listing.isFeatured, status: "approved" },
      });
      toast.success(listing.isFeatured ? "Listing unfeatured." : "Listing featured.");
      reloadAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update featured status.");
    } finally {
      setBusyId("");
    }
  };

  const loading = pendingResource.loading || approvedResource.loading;
  const error = pendingResource.error || approvedResource.error;

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Listings"
        description="Review submitted items before they appear in the marketplace."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-sm text-amber-700">Needs review</p>
          <p className="mt-2 text-2xl font-bold text-amber-900">{pending.length}</p>
          <p className="mt-2 text-xs text-amber-700">Pending moderation queue</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm text-emerald-700">Live listings</p>
          <p className="mt-2 text-2xl font-bold text-emerald-900">{approved.length}</p>
          <p className="mt-2 text-xs text-emerald-700">Visible to buyers</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total shown</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{pending.length + approved.length}</p>
          <p className="mt-2 text-xs text-slate-500">Pending and approved items</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => setActive(t)}
              className={`rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                active === t
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto">
          <select
            aria-label="Sort listings"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-emerald-500"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="popular">Most viewed</option>
          </select>
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search listings..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>
      </div>

      {loading && <div className="mt-6"><LoadingState label="Loading listings..." /></div>}
      {!loading && error && <div className="mt-6"><ErrorState message={error} onRetry={() => { pendingResource.reload(); approvedResource.reload(); }} /></div>}

      <div className="mt-6 space-y-4">
        {!loading && !error && paged.length > 0 ? (
          paged.map((listing) => (
            <div key={listing.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={listing.images[0]} alt="" className="h-20 w-20 flex-none rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/listings/${listing.id}`} className="font-semibold text-slate-900 hover:text-emerald-700">
                    {listing.title}
                  </Link>
                  <StatusBadge status={listing.status} />
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {listing.category} · {listing.condition} · {listing.location}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">{formatBDT(listing.price)}</span>
                  <span>Seller: {listing.sellerName}</span>
                  <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {listing.views} views</span>
                  <span>Posted {formatDate(listing.postedAt)}</span>
                </div>
              </div>
              <div className="flex flex-none flex-wrap gap-2">
                {listing.status === "pending" ? (
                  <>
                    <button
                      disabled={busyId === listing.id}
                      onClick={() => setConfirm({ listing, decision: "approve" })}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" /> Approve
                    </button>
                    <button
                      disabled={busyId === listing.id}
                      onClick={() => setConfirm({ listing, decision: "reject" })}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <X className="h-4 w-4" /> Reject
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      disabled={busyId === listing.id}
                      onClick={() => void doFeature(listing)}
                      title={listing.isFeatured ? "Unfeature listing" : "Feature listing"}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                        listing.isFeatured
                          ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      {listing.isFeatured ? <StarOff className="h-3.5 w-3.5" /> : <Star className="h-3.5 w-3.5" />}
                      {listing.isFeatured ? "Unfeature" : "Feature"}
                    </button>
                    <button
                      disabled={busyId === listing.id}
                      onClick={() => setConfirm({ listing, decision: "delete" })}
                      title="Remove inappropriate listing"
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                    <Link href={`/listings/${listing.id}`} className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">
                      View
                    </Link>
                  </>
                )}
              </div>
            </div>
          ))
        ) : !loading && !error ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <ClipboardCheck className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-4 text-lg font-semibold text-slate-900">No listings found</p>
            <p className="mt-2 text-sm text-slate-600">Try a different filter or search term.</p>
          </div>
        ) : null}
      </div>

      {!loading && !error && totalPages > 1 && (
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
        title={confirm?.decision === "approve" ? "Approve this listing?" : confirm?.decision === "delete" ? "Remove this listing?" : "Reject this listing?"}
        description={confirm ? `"${confirm.listing.title}" will be ${confirm.decision === "approve" ? "published to the public marketplace" : confirm.decision === "delete" ? "removed from the marketplace as inappropriate" : "removed from the approval queue"}.` : undefined}
        confirmLabel={confirm?.decision === "approve" ? "Approve listing" : confirm?.decision === "delete" ? "Remove listing" : "Reject listing"}
        danger={confirm?.decision === "reject" || confirm?.decision === "delete"}
        busy={!!busyId}
        onCancel={() => !busyId && setConfirm(null)}
        onConfirm={doDecide}
      />
    </div>
  );
}
