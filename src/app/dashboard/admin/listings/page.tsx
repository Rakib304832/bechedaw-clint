"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, Check, X, Search, Eye } from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { formatBDT, listings as allListings } from "@/lib/mock-data";
import type { Listing } from "@/lib/types";

const tabs = ["All", "Pending", "Active", "Approved", "Rejected"] as const;

export default function AdminListingsPage() {
  const [active, setActive] = useState<(typeof tabs)[number]>("All");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Listing[]>(allListings);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (l) =>
        (active === "All" || l.status.toLowerCase() === active.toLowerCase()) &&
        (!q || l.title.toLowerCase().includes(q) || l.sellerName.toLowerCase().includes(q))
    );
  }, [items, active, query]);

  const decide = (id: string, status: Listing["status"]) => {
    setItems((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
  };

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
          <p className="mt-2 text-2xl font-bold text-amber-900">{items.filter((l) => l.status === "pending").length}</p>
          <p className="mt-2 text-xs text-amber-700">In this demo dataset</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm text-emerald-700">Live listings</p>
          <p className="mt-2 text-2xl font-bold text-emerald-900">{items.filter((l) => l.status === "active" || l.status === "approved").length}</p>
          <p className="mt-2 text-xs text-emerald-700">Visible to buyers</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total reviewed</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{items.length}</p>
          <p className="mt-2 text-xs text-slate-500">All submitted items</p>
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

      <div className="mt-6 space-y-4">
        {filtered.length > 0 ? (
          filtered.map((listing) => (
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
                  <span>Posted {listing.postedAt}</span>
                </div>
              </div>
              <div className="flex flex-none gap-2">
                {listing.status !== "approved" && listing.status !== "active" && (
                  <button
                    onClick={() => decide(listing.id, "approved")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-4 w-4" /> Approve
                  </button>
                )}
                {listing.status !== "rejected" && (
                  <button
                    onClick={() => decide(listing.id, "rejected")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <X className="h-4 w-4" /> Reject
                  </button>
                )}
                {listing.status === "rejected" && (
                  <button
                    onClick={() => decide(listing.id, "pending")}
                    className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Reset to pending
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <ClipboardCheck className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-4 text-lg font-semibold text-slate-900">No listings found</p>
            <p className="mt-2 text-sm text-slate-600">Try a different filter or search term.</p>
          </div>
        )}
      </div>

      <p className="mt-5 text-xs text-slate-500">Demo moderation — decisions are local to this session only.</p>
    </div>
  );
}
