"use client";

import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  BadgeCheck,
  CreditCard,
  Star,
  Bot,
  Search,
  Tag,
  Handshake,
  PackageCheck,
} from "lucide-react";
import { HeroMarketplace3D } from "@/components/3d/hero-marketplace-3d";
import { ListingCard } from "@/components/ui/listing-card";
import { LoadingState } from "@/components/ui/api-state";
import { loadCategories, loadListings } from "@/lib/api-loaders";
import { useApiResource } from "@/lib/use-api-resource";
import { openBechedawAssistant } from "@/components/ui/bechedaw-assistant";

const steps = [
  { icon: BadgeCheck, title: "Create Account", desc: "Sign up in minutes and verify your profile to join a trusted community." },
  { icon: Tag, title: "List or Browse", desc: "Post your pre-owned item or explore thousands of verified listings." },
  { icon: CreditCard, title: "Secure Payment", desc: "Pay safely through trusted gateways with full transaction protection." },
  { icon: PackageCheck, title: "Receive & Review", desc: "Get your item, confirm delivery, and share honest feedback." },
];

const why = [
  { icon: BadgeCheck, title: "Verified Sellers", desc: "Seller applications are reviewed by admins before listing privileges are granted." },
  { icon: ShieldCheck, title: "Moderated Listings", desc: "Every product listing is reviewed to keep the marketplace clean and safe." },
  { icon: CreditCard, title: "Secure Payments", desc: "Server-verified payments protect both buyers and sellers from fraud." },
  { icon: Star, title: "Community Reviews", desc: "Real ratings from completed orders help you buy with confidence." },
  { icon: Bot, title: "AI Shopping Assistant", desc: "Get grounded product recommendations from our Gemini-powered assistant." },
];

export default function HomePage() {
  const categoriesResource = useApiResource((signal) =>
    loadCategories().then((items) => {
      void signal;
      return items;
    }), []
  );
  const listingsResource = useApiResource((signal) => loadListings({ limit: 50 }, signal), []);

  const allListings = listingsResource.data?.items || [];
  const featuredListings = [...allListings]
    .sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured))
    .slice(0, 4);
  const categories = (categoriesResource.data || []).map((c) => ({
    ...c,
    count: allListings.filter((l) => l.categoryId === c.id).length,
  }));

  return (
    <div className="overflow-x-hidden">
      {/* HERO */}
      <section className="relative border-b border-slate-200 bg-gradient-to-b from-emerald-50/70 via-white to-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_rgba(16,185,129,0.12),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(14,165,233,0.10),_transparent_50%)]" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Bangladesh&apos;s trusted pre-owned marketplace
            </span>
            <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl text-balance">
              Buy & sell pre-owned goods with{" "}
              <span className="text-emerald-600">real trust.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">
              Bechedaw replaces unverified social media buy-and-sell with a structured, secure, and community-driven marketplace. Find great deals or give your items a second life.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/become-seller"
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-800"
              >
                Start Selling <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/listings"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
              >
                <Search className="h-4 w-4" /> Explore Listings
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-slate-600">
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Verified sellers</div>
              <div className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-emerald-600" /> Secure payments</div>
              <button
                type="button"
                onClick={() => openBechedawAssistant()}
                className="flex items-center gap-2 rounded-md text-left transition hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                <Bot className="h-4 w-4 text-emerald-600" /> AI assistant
              </button>
            </div>
          </div>
          <div className="relative">
            <HeroMarketplace3D />
          </div>
        </div>
      </section>

      {/* FEATURED LISTINGS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">Handpicked for you</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Featured listings</h2>
            <p className="mt-2 max-w-2xl text-slate-600">Discover quality pre-owned items from verified sellers across Bangladesh.</p>
          </div>
          <Link href="/listings" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            View all listings <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listingsResource.loading && <LoadingState label="Loading featured listings…" />}
          {!listingsResource.loading && featuredListings.length === 0 && (
            <p className="text-sm text-slate-500">No approved listings yet. Check back soon.</p>
          )}
          {featuredListings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">Simple & secure</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">How Bechedaw works</h2>
            <p className="mt-3 text-slate-600">Four easy steps to buy or sell pre-owned goods with confidence.</p>
          </div>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.title} className="relative rounded-2xl border border-slate-200 bg-slate-50/60 p-6 transition hover:-translate-y-1 hover:border-emerald-200 hover:bg-white hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                    <s.icon className="h-6 w-6" />
                  </span>
                  <span className="text-4xl font-black text-slate-100">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">Browse by category</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Popular categories</h2>
            <p className="mt-2 text-slate-600">Find exactly what you need across our most active categories.</p>
          </div>
          <Link href="/categories" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800">
            All categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categoriesResource.loading && <LoadingState label="Loading categories…" />}
          {categories.map((c) => (
            <Link
              key={c.id}
              href={`/listings?category=${encodeURIComponent(c.id)}`}
              className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img src={c.image} alt={c.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-lg font-semibold text-white">{c.name}</p>
                <p className="mt-1 text-sm text-slate-200">{c.count} listings</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE */}
      <section className="border-y border-slate-200 bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-emerald-400">Why choose Bechedaw</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl text-balance">
                A marketplace built on trust, not guesswork.
              </h2>
              <p className="mt-4 max-w-lg text-lg leading-8 text-slate-300">
                We built Bechedaw to fix the chaos of informal buy-and-sell groups. Every seller, listing, and payment flows through a verified, moderated system.
              </p>
              <div className="mt-8 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
                  <Handshake className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-semibold text-white">Community-first marketplace</p>
                  <p className="text-sm text-slate-400">Made for real people in Bangladesh to trade safely.</p>
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {why.map((w) => {
                const content = (
                  <>
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
                      <w.icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-semibold text-white">{w.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-slate-400">{w.desc}</p>
                  </>
                );
                const className = "rounded-2xl border border-white/10 bg-white/5 p-5 text-left backdrop-blur transition hover:bg-white/10";
                return w.title === "AI Shopping Assistant" ? (
                  <button
                    key={w.title}
                    type="button"
                    onClick={() => openBechedawAssistant()}
                    className={`${className} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400`}
                  >
                    {content}
                  </button>
                ) : (
                  <div key={w.title} className={className}>
                    {content}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 px-8 py-14 text-white shadow-2xl sm:px-14">
          <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-16 left-10 h-56 w-56 rounded-full bg-black/10 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to give your items a second life?</h2>
              <p className="mt-3 max-w-xl text-emerald-50">Join thousands of people buying and selling pre-owned goods safely on Bechedaw.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-emerald-700 shadow-lg transition hover:bg-emerald-50">
                Create free account <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/listings" className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">
                Browse listings
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
