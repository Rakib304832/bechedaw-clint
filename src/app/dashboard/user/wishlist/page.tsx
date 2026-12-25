"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { Heart, Trash2, ShoppingBag } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadWishlist } from "@/lib/api-loaders";
import { formatBDT } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";

export default function WishlistPage() {
  const toast = useToast();
  const resource = useApiResource((signal) => loadWishlist(signal), []);
  const [busyId, setBusyId] = useState("");
  const items = useMemo(() => resource.data || [], [resource.data]);

  const remove = async (id: string) => {
    setBusyId(id);
    try {
      await apiFetch(`/api/v1/users/me/wishlist/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast.success("Removed from wishlist.");
      resource.reload();
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not remove item."); }
    finally { setBusyId(""); }
  };

  return (
    <div>
      <PageHeader eyebrow="Buyer dashboard" title="Wishlist" description="Items you saved for later." action={{ href: "/listings", label: "Browse listings" }} />
      {resource.loading && <LoadingState label="Loading wishlist..." />}
      {resource.error && <ErrorState message={resource.error} onRetry={resource.reload} />}
      {!resource.loading && !resource.error && items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-4 text-lg font-semibold text-slate-900">Your wishlist is empty</p>
          <p className="mt-2 text-sm text-slate-600">Save listings you like and come back later.</p>
          <Link href="/listings" className="mt-5 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white">Browse listings</Link>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((l) => (
          <div key={l.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={l.images[0]} alt={l.title} className="h-44 w-full object-cover" />
            <div className="p-4">
              <Link href={`/listings/${l.id}`} className="font-semibold text-slate-900 hover:text-emerald-700">{l.title}</Link>
              <p className="mt-1 text-sm text-slate-500">{l.location} · {l.condition}</p>
              <p className="mt-3 text-lg font-bold text-emerald-700">{formatBDT(l.price)}</p>
              <div className="mt-4 flex gap-2">
                <Link href={`/listings/${l.id}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"><ShoppingBag className="h-4 w-4" /> View</Link>
                <button disabled={busyId===l.id} onClick={() => void remove(l.id)} className="inline-flex items-center justify-center rounded-xl border border-rose-200 px-3 py-2.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
