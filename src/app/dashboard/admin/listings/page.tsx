"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, Check, X, Search, Eye } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadListings, loadPendingListings } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import type { Listing } from "@/lib/types";

const tabs = ["Pending", "Approved", "All"] as const;

export default function AdminListingsPage() {
  const [active, setActive] = useState<(typeof tabs)[number]>("Pending");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState("");
  const [actionError, setActionError] = useState("");

  const pendingResource = useApiResource((signal) => loadPendingListings(signal), []);
  const approvedResource = useApiResource((signal) => loadListings({ limit: 50 }, signal), []);

  const pending = useMemo(() => pendingResource.data || [], [pendingResource.data]);
  const approved = useMemo(
    () => approvedResource.data?.items || [],
    [approvedResource.data]
  );
  const items = useMemo(() => {
    const combined =
      active === "Pending" ? pending : active === "Approved" ? approved : [...pending, ...approved];
    const q = query.trim().toLowerCase();
    return combined.filter(
      (l) => !q || l.title.toLowerCase().includes(q) || l.sellerName.toLowerCase().includes(q)
    );
  }, [active, pending, approved, query]);

  const decide = async (listing: Listing, decision: "approve" | "reject") => {
    setBusyId(listing.id);
    setActionError("");
    try {
      await apiFetch(`/api/v1/listings/${encodeURIComponent(listing.id)}/${decision}`, {
        method: "PATCH",
      });
      pendingResource.reload();
      approvedResource.reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to update listing.");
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
        title="Listings moderation"
        description="Review submitted items before they appear in the marketplace."
      />

      <div className="grid gap-5 sm:grid-cols-3">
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

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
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
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search listings..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
      </div>

      {actionError && <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{actionError}</p>}
      {loading && <div className="mt-6"><LoadingState label="Loading listings..." /></div>}
      {!loading && error && <div className="mt-6"><ErrorState message={error} onRetry={() => { pendingResource.reload(); approvedResource.reload(); }} /></div>}

      <div className="mt-6 space-y-4">
        {!loading && !error && items.length > 0 ? (
          items.map((listing) => (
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
                  {listing.category} Â· {listing.condition} Â· {listing.location}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="font-semibold text-slate-800">{formatBDT(listing.price)}</span>
                  <span>Seller: {listing.sellerName}</span>
                  <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5" /> {listing.views} views</span>
                  <span>Posted {formatDate(listing.postedAt)}</span>
                </div>
              </div>
              <div className="flex flex-none gap-2">
                {listing.status === "pending" ? (
                  <>
                    <button
                      disabled={busyId === listing.id}
                      onClick={() => void decide(listing, "approve")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <Check className="h-4 w-4" /> Approve
                    </button>
                    <button
                      disabled={busyId === listing.id}
                      onClick={() => void decide(listing, "reject")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                    >
                      <X className="h-4 w-4" /> Reject
                    </button>
                  </>
                ) : (
                  <Link href={`/listings/${listing.id}`} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                    View listing
                  </Link>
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
    </div>
  );
}

