"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { ListingCard } from "@/components/ui/listing-card";
import { categories, listings as allListings } from "@/lib/mock-data";

const conditions = ["New", "Like New", "Used", "Refurbished"] as const;
const locations = ["Dhaka", "Chattogram", "Sylhet", "Rajshahi", "Khulna"];
const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "popular", label: "Popularity (Views)" },
];

type FiltersProps = {
  category: string;
  setCategory: (v: string) => void;
  condition: string;
  setCondition: (v: string) => void;
  location: string;
  setLocation: (v: string) => void;
  minPrice: string;
  setMinPrice: (v: string) => void;
  maxPrice: string;
  setMaxPrice: (v: string) => void;
  clearFilters: () => void;
};

function Filters({
  category, setCategory, condition, setCondition, location, setLocation,
  minPrice, setMinPrice, maxPrice, setMaxPrice, clearFilters,
}: FiltersProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="text-sm font-semibold text-slate-900">Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
          <option value="All">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-900">Price range (?)</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)} type="number" placeholder="Min" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} type="number" placeholder="Max" className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
        </div>
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-900">Condition</p>
        <div className="mt-2 space-y-2">
          {["All", ...conditions].map((c) => (
            <label key={c} className="flex items-center gap-2 text-sm text-slate-700">
              <input type="radio" name="condition" checked={condition === c} onChange={() => setCondition(c)} className="accent-emerald-600" />
              {c === "All" ? "Any condition" : c}
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="text-sm font-semibold text-slate-900">Location</label>
        <select value={location} onChange={(e) => setLocation(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
          <option value="All">All locations</option>
          {locations.map((l) => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>
      <button onClick={clearFilters} className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
        Clear filters
      </button>
    </div>
  );
}

export function ListingsClient() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [condition, setCondition] = useState<string>("All");
  const [location, setLocation] = useState<string>("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sort, setSort] = useState("newest");
  const [mobileFilters, setMobileFilters] = useState(false);

  const filtered = useMemo(() => {
    let items = [...allListings];
    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter((l) => l.title.toLowerCase().includes(q) || l.description.toLowerCase().includes(q));
    }
    if (category !== "All") items = items.filter((l) => l.category === category);
    if (condition !== "All") items = items.filter((l) => l.condition === condition);
    if (location !== "All") items = items.filter((l) => l.location.toLowerCase().includes(location.toLowerCase()));
    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;
    if (min !== null) items = items.filter((l) => l.price >= min);
    if (max !== null) items = items.filter((l) => l.price <= max);

    switch (sort) {
      case "price-asc": items.sort((a, b) => a.price - b.price); break;
      case "price-desc": items.sort((a, b) => b.price - a.price); break;
      case "popular": items.sort((a, b) => b.views - a.views); break;
      default: items.sort((a, b) => +new Date(b.postedAt) - +new Date(a.postedAt));
    }
    return items;
  }, [query, category, condition, location, minPrice, maxPrice, sort]);

  const clearFilters = () => {
    setQuery(""); setCategory("All"); setCondition("All"); setLocation("All"); setMinPrice(""); setMaxPrice(""); setSort("newest");
  };

  const filterProps: FiltersProps = {
    category, setCategory, condition, setCondition, location, setLocation,
    minPrice, setMinPrice, maxPrice, setMaxPrice, clearFilters,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">Marketplace</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Browse listings</h1>
          <p className="mt-2 text-slate-600">Find verified pre-owned goods from trusted sellers across Bangladesh.</p>
        </div>
        <p className="text-sm text-slate-500"><span className="font-semibold text-slate-900">{filtered.length}</span> items found</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by title or description..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
          {sortOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button onClick={() => setMobileFilters(true)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 lg:hidden">
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:block h-fit sticky top-24">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Filters</h2>
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
          </div>
          <Filters {...filterProps} />
        </aside>

        <div>
          {filtered.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((l) => <ListingCard key={l.id} listing={l} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <p className="text-lg font-semibold text-slate-900">No listings found</p>
              <p className="mt-2 text-sm text-slate-600">Try adjusting your search or filters to find what you&apos;re looking for.</p>
              <button onClick={clearFilters} className="mt-5 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">Clear filters</button>
            </div>
          )}

          {filtered.length > 0 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-500 hover:bg-slate-50" disabled>Previous</button>
              <button className="rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white">1</button>
              <button className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50">2</button>
              <button className="rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50">3</button>
              <button className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50">Next</button>
            </div>
          )}
        </div>
      </div>

      {mobileFilters && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 lg:hidden">
          <div className="absolute inset-y-0 right-0 w-full max-w-sm overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">Filters</h2>
              <button onClick={() => setMobileFilters(false)} className="rounded-lg p-2 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <Filters {...filterProps} />
            <button onClick={() => setMobileFilters(false)} className="mt-6 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700">Show results</button>
          </div>
        </div>
      )}
    </div>
  );
}
