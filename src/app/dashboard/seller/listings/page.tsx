"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Store,
  PlusCircle,
  Search,
  Pencil,
  Trash2,
  Eye,
  MoreHorizontal,
} from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { formatBDT, listings as allListings } from "@/lib/mock-data";
import type { Listing } from "@/lib/types";

const tabs = ["All", "Active", "Pending", "Sold"] as const;

export default function SellerListingsPage() {
  const [active, setActive] = useState<(typeof tabs)[number]>("All");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Listing[]>(allListings);

  const filtered = useMemo(() => {
    return items.filter((l) => {
      const matchesTab = active === "All" || l.status.toLowerCase() === active.toLowerCase();
      const q = query.trim().toLowerCase();
      return matchesTab && (!q || l.title.toLowerCase().includes(q) || l.category.toLowerCase().includes(q));
    });
  }, [items, active, query]);

  const remove = (id: string) => {
    setItems((prev) => prev.filter((l) => l.id !== id));
  };

  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title="My listings"
        description="Create, edit, and track the items you have for sale."
        action={{ href: "/dashboard/seller/listings/create", label: "Create listing" }}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap gap-2">
          {tabs.map((t) => {
            const count =
              t === "All"
                ? items.length
                : items.filter((l) => l.status.toLowerCase() === t.toLowerCase()).length;
            return (
              <button
                key={t}
                onClick={() => setActive(t)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active === t
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {t} <span className="ml-1 opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your listings..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {filtered.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Item</th>
                  <th className="px-5 py-3 font-semibold">Price</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Views</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((listing) => (
                  <tr key={listing.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={listing.images[0]} alt="" className="h-12 w-12 flex-none rounded-lg object-cover" />
                        <div className="min-w-0">
                          <Link href={`/listings/${listing.id}`} className="block max-w-xs truncate font-semibold text-slate-900 hover:text-emerald-700">
                            {listing.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-slate-500">{listing.category} · {listing.condition}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-900">{formatBDT(listing.price)}</td>
                    <td className="px-5 py-4"><StatusBadge status={listing.status} /></td>
                    <td className="px-5 py-4 text-slate-600">
                      <span className="inline-flex items-center gap-1"><Eye className="h-3.5 w-3.5 text-slate-400" /> {listing.views}</span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/dashboard/seller/listings/create`} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white" title="Edit (demo)">
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </Link>
                        <button onClick={() => remove(listing.id)} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50" title="Remove (demo)">
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-16 text-center">
            <Store className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-4 text-lg font-semibold text-slate-900">No listings found</p>
            <p className="mt-2 text-sm text-slate-600">Create your first listing or adjust your filters.</p>
            <Link href="/dashboard/seller/listings/create" className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
              <PlusCircle className="h-4 w-4" /> Create listing
            </Link>
          </div>
        )}
      </div>

      <p className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <MoreHorizontal className="h-4 w-4" /> Demo management — changes are local to this session only.
      </p>
    </div>
  );
}
