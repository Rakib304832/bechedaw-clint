"use client";

import Link from "next/link";
import { useState } from "react";
import {
  PlusCircle,
  ImagePlus,
  X,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { ErrorState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadCategories } from "@/lib/api-loaders";
import { useApiResource } from "@/lib/use-api-resource";
import type { Condition } from "@/lib/types";

const conditions: { label: Condition; value: string }[] = [
  { label: "New", value: "new" },
  { label: "Like New", value: "like-new" },
  { label: "Used", value: "used" },
  { label: "Refurbished", value: "refurbished" },
];

export function CreateListingForm() {
  const categoriesResource = useApiResource((signal) =>
    loadCategories().then((items) => {
      void signal;
      return items;
    }), []
  );
  const categories = categoriesResource.data || [];

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [condition, setCondition] = useState("like-new");
  const [location, setLocation] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([""]);
  const [status, setStatus] = useState<"idle" | "loading" | "submitted">("idle");
  const [error, setError] = useState("");

  const selectedCategory = categoryId || categories[0]?.id || "";

  const reset = () => {
    setStatus("idle");
    setTitle(""); setDescription(""); setPrice(""); setCategoryId("");
    setLocation(""); setImageUrls([""]); setCondition("like-new");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!title.trim() || !description.trim() || !price || !location.trim()) {
      setError("Please fill in the title, description, price, and location.");
      return;
    }
    if (Number(price) <= 0) {
      setError("Price must be greater than zero.");
      return;
    }
    if (!selectedCategory) {
      setError("Categories are still loading. Try again in a moment.");
      return;
    }
    const cleanedImages = imageUrls.map((u) => u.trim()).filter(Boolean);
    if (cleanedImages.length < 1 || cleanedImages.length > 10) {
      setError("Please provide 1 to 10 image URLs.");
      return;
    }
    if (cleanedImages.some((u) => { try { return new URL(u).protocol !== "https:"; } catch { return true; } })) {
      setError("Every image URL must be a valid https URL.");
      return;
    }
    setStatus("loading");
    try {
      await apiFetch("/api/v1/listings", {
        method: "POST",
        body: {
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          categoryId: selectedCategory,
          condition,
          location: location.trim(),
          images: cleanedImages,
        },
      });
      setStatus("submitted");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit your listing.");
      setStatus("idle");
    }
  };

  if (status === "submitted") {
    return (
      <div>
        <PageHeader eyebrow="Seller dashboard" title="Create listing" description="Add a new item to the marketplace." />
        <div className="mx-auto max-w-2xl rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center sm:p-12">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <p className="mt-5 inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
            Status: Pending admin review
          </p>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Listing submitted</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-700">
            Thanks! <span className="font-medium text-slate-900">{title}</span> is awaiting admin approval.
            Once approved, it will be visible to buyers on the marketplace.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/dashboard/seller/listings" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800">
              View my listings <ArrowRight className="h-4 w-4" />
            </Link>
            <button onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
              <PlusCircle className="h-4 w-4" /> Add another
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title="Create a listing"
        description="Add the details buyers need to make a confident decision."
        action={{ href: "/dashboard/seller/listings", label: "My listings" }}
      />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <form onSubmit={onSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Item details</h2>
              <p className="mt-1 text-sm text-slate-600">Be honest about condition — it builds buyer trust.</p>
            </div>

            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-800">Listing title *</label>
              <input
                id="title"
                required
                minLength={3}
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. iPhone 13 Pro (128GB) - Graphite"
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <label htmlFor="description" className="block text-sm font-medium text-slate-800">Description *</label>
              <textarea
                id="description"
                required
                minLength={10}
                rows={5}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Condition, included accessories, why you're selling, pickup details..."
                className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-slate-800">Price (৳) *</label>
                <input
                  id="price"
                  type="number"
                  min={1}
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 18500"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-slate-800">Category *</label>
                <select
                  id="category"
                  required
                  value={selectedCategory}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="condition" className="block text-sm font-medium text-slate-800">Condition</label>
                <select
                  id="condition"
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  {conditions.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-slate-800">Location *</label>
                <input
                  id="location"
                  required
                  minLength={2}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Dhaka, Uttara"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-3">
                <label className="block text-sm font-medium text-slate-800">Photo URLs (https, 1-10) *</label>
                <button type="button" onClick={() => setImageUrls((u) => (u.length < 10 ? [...u, ""] : u))} className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 disabled:opacity-50" disabled={imageUrls.length >= 10}>+ Add image</button>
              </div>
              <div className="mt-2 space-y-2">
                {imageUrls.map((url, i) => (
                  <div key={i} className="relative">
                    <ImagePlus className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input id="create-listing-form-url" name="url" aria-label="url"
                      value={url}
                      onChange={(e) => setImageUrls((arr) => arr.map((v, idx) => (idx === i ? e.target.value : v)))}
                      placeholder="https://example.com/photo.jpg"
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-10 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />
                    {imageUrls.length > 1 && (
                      <button type="button" onClick={() => setImageUrls((arr) => arr.filter((_, idx) => idx !== i))} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600" aria-label="Remove image">
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-500">Provide at least 1 direct https image URL (max 10).</p>
            </div>

            {categoriesResource.error && (
              <ErrorState message={categoriesResource.error} onRetry={categoriesResource.reload} />
            )}
            {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">Your listing will be reviewed by an admin before going live.</p>
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-70"
              >
                {status === "loading" ? "Submitting..." : "Submit for review"} <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"><Sparkles className="h-5 w-5" /></span>
            <p className="mt-4 font-semibold text-emerald-900">Tips for a great listing</p>
            <ul className="mt-3 space-y-2 text-sm text-emerald-800">
              {[
                "Use a clear, specific title with the brand/model.",
                "Add real photos from different angles.",
                "Describe flaws honestly to avoid disputes.",
                "Include a pickup-friendly location.",
              ].map((tip) => (
                <li key={tip} className="flex gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600" /> {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="flex items-center gap-2 font-semibold text-slate-900"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Moderation</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Bechedaw reviews every listing before it appears publicly. This keeps the marketplace safe and trustworthy for everyone.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
