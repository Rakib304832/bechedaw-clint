"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadCategories, loadListing } from "@/lib/api-loaders";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";

type FormState = {
  title: string;
  description: string;
  price: string;
  categoryId: string;
  condition: string;
  location: string;
  status: string;
};

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const listingRes = useApiResource((signal) => loadListing(String(id)), [id]);
  const catsRes = useApiResource(() => loadCategories(), []);
  const listing = listingRes.data;
  const categories = catsRes.data || [];
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<FormState | null>(null);

  const current: FormState | null =
    form ||
    (listing
      ? {
          title: listing.title,
          description: listing.description,
          price: String(listing.price),
          categoryId: listing.categoryId || "",
          condition: listing.condition,
          location: listing.location,
          status: listing.status,
        }
      : null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    setBusy(true);
    try {
      await apiFetch(`/api/v1/listings/${encodeURIComponent(String(id))}`, {
        method: "PATCH",
        body: {
          title: current.title,
          description: current.description,
          price: Number(current.price),
          categoryId: current.categoryId,
          condition: current.condition,
          location: current.location,
          status: current.status,
        },
      });
      toast.success("Listing updated.");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update listing.");
    } finally {
      setBusy(false);
    }
  };

  if (listingRes.loading) return <LoadingState label="Loading listing..." />;
  if (listingRes.error) return <ErrorState message={listingRes.error} onRetry={listingRes.reload} />;
  if (!listing || !current) return <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">Listing not found.</div>;

  return (
    <div>
      <div className="mb-4">
        <Link href="/dashboard/seller/listings" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </Link>
      </div>
      <PageHeader eyebrow="Seller dashboard" title="Edit listing" description="Update your listing details. Price/description changes may require admin review by backend policy." />
      <form onSubmit={save} className="max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Title</label>
          <input value={current.title} onChange={(e) => setForm({ ...current, title: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
          <textarea rows={5} value={current.description} onChange={(e) => setForm({ ...current, description: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Price (BDT)</label>
            <input type="number" min={0} value={current.price} onChange={(e) => setForm({ ...current, price: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
            <select value={current.categoryId} onChange={(e) => setForm({ ...current, categoryId: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Condition</label>
            <select value={current.condition} onChange={(e) => setForm({ ...current, condition: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
              <option value="new">New</option>
              <option value="like-new">Like new</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Location</label>
            <input value={current.location} onChange={(e) => setForm({ ...current, location: e.target.value })} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Status</label>
          <select value={current.status} onChange={(e) => setForm({ ...current, status: e.target.value })} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
            <option value="active">Active</option>
            <option value="sold">Sold</option>
            <option value="hidden">Hidden</option>
          </select>
          <p className="mt-1 text-xs text-slate-500">Moderation status is controlled by admin review.</p>
        </div>
        <button disabled={busy} type="submit" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
          <Save className="h-4 w-4" /> {busy ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}
