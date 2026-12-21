"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  MapPin, Eye, BadgeCheck, Heart, Share2, ShieldCheck, Truck, MessageCircle,
  Send, Bot, X, Star, Flag, Sparkles,
} from "lucide-react";
import { listings, formatBDT } from "@/lib/mock-data";
import type { Listing } from "@/lib/types";
import { ListingCard } from "@/components/ui/listing-card";

function AiAssistant({ listingTitle, price }: { listingTitle: string; price: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([
    { role: "assistant", text: `Hi! I'm the Bechedaw AI Shopping Assistant. I can help you evaluate "${listingTitle}" (${price}), compare options, or suggest what to check before buying. What would you like to know?` },
  ]);

  const suggestions = ["Is this a good price?", "What should I check before buying?", "Show similar alternatives"];

  const replyFor = (q: string) => {
    const lower = q.toLowerCase();
    if (lower.includes("price")) return `Based on similar pre-owned listings on Bechedaw, ${listingTitle} at ${price} is competitively priced. I recommend comparing the condition, included accessories, and seller rating before deciding. Verified sellers with 4.5+ ratings are generally a safe choice.`;
    if (lower.includes("check") || lower.includes("buying")) return `Before buying, check: (1) the item's condition matches the description, (2) ask the seller for real photos/receipt, (3) confirm pickup/delivery details, (4) verify the seller badge and reviews, and (5) use Bechedaw's secure payment — avoid off-platform payments.`;
    if (lower.includes("alternative") || lower.includes("similar")) return `I found similar options in this category on Bechedaw. Scroll down to the "Similar listings" section to compare price, condition, and seller ratings. Look for "Like New" condition and verified sellers for the best value.`;
    return `Great question. For "${listingTitle}", I recommend reviewing the seller's rating, confirming the item's condition, and using secure payment through Bechedaw. If you'd like, ask me about price fairness, what to check before buying, or similar alternatives.`;
  };

  const send = (text: string) => {
    const q = text.trim();
    if (!q) return;
    setMessages((m) => [...m, { role: "user", text: q }, { role: "assistant", text: replyFor(q) }]);
    setInput("");
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100">
        <Sparkles className="h-4 w-4" /> Ask AI Shopping Assistant
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-4 sm:items-center">
          <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-950 px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300"><Bot className="h-5 w-5" /></span>
                <div>
                  <p className="font-semibold">AI Shopping Assistant</p>
                  <p className="text-xs text-slate-400">Powered by Gemini • Grounded to Bechedaw</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[50vh] space-y-4 overflow-y-auto px-5 py-5">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${m.role === "user" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>{m.text}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-200 px-5 py-3">
              <div className="mb-3 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => send(s)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-emerald-300 hover:text-emerald-700">{s}</button>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(input)} placeholder="Ask about this product..." className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                <button onClick={() => send(input)} className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"><Send className="h-4 w-4" /></button>
              </div>
              <p className="mt-2 text-[11px] text-slate-400">Demo assistant. Production version uses the Gemini API via a secure server proxy.</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ListingDetailClient({ listing }: { listing: Listing }) {
  const [activeImg, setActiveImg] = useState(0);
  const similar = useMemo(() => listings.filter((l) => l.category === listing.category && l.id !== listing.id).slice(0, 4), [listing]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-slate-900">Home</Link>
        <span>/</span>
        <Link href="/listings" className="hover:text-slate-900">Listings</Link>
        <span>/</span>
        <span className="truncate text-slate-700">{listing.title}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100">
            <div className="aspect-[4/3]">
              <img src={listing.images[activeImg]} alt={listing.title} className="h-full w-full object-cover" />
            </div>
          </div>
          {listing.images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {listing.images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)} className={`overflow-hidden rounded-xl border-2 ${i === activeImg ? "border-emerald-500" : "border-transparent"} aspect-[4/3] bg-slate-100`}>
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">{listing.condition}</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">{listing.category}</span>
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">{listing.title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500">
            <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {listing.location}</span>
            <span className="flex items-center gap-1"><Eye className="h-4 w-4" /> {listing.views} views</span>
            <span>Posted {listing.postedAt}</span>
          </div>

          <div className="mt-6 flex items-end gap-3">
            <p className="text-3xl font-bold text-slate-900">{formatBDT(listing.price)}</p>
            {listing.originalPrice && <p className="mb-1 text-base text-slate-400 line-through">{formatBDT(listing.originalPrice)}</p>}
            {listing.originalPrice && <span className="mb-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600">Save {Math.round((1 - listing.price / listing.originalPrice) * 100)}%</span>}
          </div>

          <p className="mt-6 leading-7 text-slate-600">{listing.description}</p>

          <div className="mt-8 space-y-3">
            <button className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800">Buy Now / Place Order</button>
            <div className="grid grid-cols-2 gap-3">
              <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><MessageCircle className="h-4 w-4" /> Chat with Seller</button>
              <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Heart className="h-4 w-4" /> Save</button>
            </div>
            <AiAssistant listingTitle={listing.title} price={formatBDT(listing.price)} />
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">{listing.sellerName.charAt(0)}</span>
                <div>
                  <p className="flex items-center gap-1.5 font-semibold text-slate-900">{listing.sellerName}{listing.sellerVerified && <BadgeCheck className="h-4 w-4 text-emerald-500" />}</p>
                  <p className="flex items-center gap-1 text-sm text-slate-500"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {listing.sellerRating} rating · Verified seller</p>
                </div>
              </div>
              <button className="text-sm font-medium text-slate-500 hover:text-slate-900"><Share2 className="h-4 w-4" /></button>
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-600" />
              <div><p className="text-sm font-semibold text-slate-900">Buyer protection</p><p className="text-xs text-slate-500">Secure payment & verified listing.</p></div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
              <Truck className="mt-0.5 h-5 w-5 text-emerald-600" />
              <div><p className="text-sm font-semibold text-slate-900">Easy handoff</p><p className="text-xs text-slate-500">Coordinate delivery with the seller.</p></div>
            </div>
          </div>

          <button className="mt-6 inline-flex items-center gap-2 text-xs text-slate-400 hover:text-rose-600"><Flag className="h-3.5 w-3.5" /> Report this listing</button>
        </div>
      </div>

      {similar.length > 0 && (
        <div className="mt-20 border-t border-slate-200 pt-12">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Similar listings</h2>
          <p className="mt-2 text-slate-600">More options in {listing.category} you might like.</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        </div>
      )}
    </div>
  );
}
