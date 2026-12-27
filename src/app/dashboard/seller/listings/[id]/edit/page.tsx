"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadCategories, loadListing } from "@/lib/api-loaders";
import { listingImage } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";

type FormState = {
  title: string;
  description: string;
  price: string;
  categoryId: string;
  condition: "new" | "like-new" | "used" | "refurbished";
  location: string;
  images: string[];
};

function isHttpsUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:";
  } catch {
    return false;
  }
}

export default function EditListingPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const toast = useToast();
  const listingRes = useApiResource((signal) => { void signal; return loadListing(String(id)); }, [id]);
  const catsRes = useApiResource(() => loadCategories(), []);
  const listing = listingRes.data;
  const categories = catsRes.data || [];
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState<FormState | null>(null);
  const [formError, setFormError] = useState("");

  const realImages = (listing?.images || []).filter((img) => img && img !== listingImage(undefined, listing?.category || ""));
  const current: FormState | null =
    form ||
    (listing
      ? {
          title: listing.title,
          description: listing.description,
          price: String(listing.price),
          categoryId: listing.categoryId || "",
          condition: listing.conditionRaw,
          location: listing.location,
          images: realImages.length > 0 ? realImages : [""],
        }
      : null);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    if (!current) return;
    setForm({ ...current, [key]: value });
    setFormError("");
  };

  const setImage = (index: number, value: string) => {
    if (!current) return;
    const images = [...current.images];
    images[index] = value;
    setField("images", images);
  };
  const addImage = () => { if (current && current.images.length < 10) setField("images", [...current.images, ""]); };
  const removeImage = (index: number) => {
    if (!current) return;
    const next = current.images.filter((_, i) => i !== index);
    setField("images", next.length ? next : [""]);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!current) return;
    const title = current.title.trim();
    const description = current.description.trim();
    const location = current.location.trim();
    const price = Number(current.price);
    const images = current.images.map((s) => s.trim()).filter(Boolean);

    if (title.length < 3 || title.length > 200) return setFormError("Title must be 3-200 characters.");
    if (description.length < 10 || description.length > 5000) return setFormError("Description must be 10-5000 characters.");
    if (!Number.isFinite(price) || price <= 0) return setFormError("Price must be greater than 0.");
    if (!current.categoryId) return setFormError("Please select a category.");
    if (location.length < 2 || location.length > 150) return setFormError("Location must be 2-150 characters.");
    if (images.length < 1 || images.length > 10) return setFormError("Provide 1 to 10 image URLs.");
    if (images.some((u) => !isHttpsUrl(u))) return setFormError("Every image URL must be a valid https URL.");

    setBusy(true);
    setFormError("");
    try {
      await apiFetch(`/api/v1/listings/${encodeURIComponent(String(id))}`, {
        method: "PATCH",
        body: {
          title,
          description,
          price,
          categoryId: current.categoryId,
          condition: current.condition,
          location,
          images,
        },
      });
      toast.success("Listing updated. It may require admin review before going live.");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not update listing.";
      setFormError(msg);
      toast.error(msg);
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
      <PageHeader eyebrow="Seller dashboard" title="Edit listing" description="Update your listing details. Saving changes sends the listing back to pending review per contract." />
      <form onSubmit={save} className="max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Title</label>
          <input id="field-title" name="title" aria-label="title" value={current.title} onChange={(e) => setField("title", e.target.value)} required minLength={3} maxLength={200} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
          <textarea id="field-description" name="description" aria-label="description" rows={5} value={current.description} onChange={(e) => setField("description", e.target.value)} required minLength={10} maxLength={5000} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Price (BDT)</label>
            <input id="field-price" name="price" aria-label="price" type="number" min={1} step="1" value={current.price} onChange={(e) => setField("price", e.target.value)} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
            <select id="field-categoryid" name="categoryid" aria-label="categoryid" value={current.categoryId} onChange={(e) => setField("categoryId", e.target.value)} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
              <option value="">Select category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Condition</label>
            <select id="field-condition" name="condition" aria-label="condition" value={current.condition} onChange={(e) => setField("condition", e.target.value as FormState["condition"])} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
              <option value="new">New</option>
              <option value="like-new">Like New</option>
              <option value="used">Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Location</label>
            <input id="field-location" name="location" aria-label="location" value={current.location} onChange={(e) => setField("location", e.target.value)} required minLength={2} maxLength={150} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <label className="block text-sm font-medium text-slate-700">Image URLs (https, 1-10)</label>
            <button type="button" onClick={addImage} disabled={current.images.length >= 10} className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 disabled:opacity-50"><Plus className="h-3.5 w-3.5" /> Add image</button>
          </div>
          <div className="mt-2 space-y-2">
            {current.images.map((img, i) => (
              <div key={i} className="flex gap-2">
                <input id="field-img" name="img" aria-label="img" value={img} onChange={(e) => setImage(i, e.target.value)} placeholder="https://..." className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                <button type="button" onClick={() => removeImage(i)} className="inline-flex items-center rounded-xl border border-slate-200 px-3 text-slate-500 hover:bg-rose-50 hover:text-rose-600" aria-label="Remove image"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">Use direct https image URLs. The placeholder image is never sent.</p>
        </div>

        {formError && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{formError}</p>}

        <button disabled={busy} type="submit" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">
          <Save className="h-4 w-4" /> {busy ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}
