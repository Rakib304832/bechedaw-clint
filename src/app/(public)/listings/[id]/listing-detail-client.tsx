"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { useState } from "react";
import {
  MapPin, Eye, BadgeCheck, Heart, Share2, ShieldCheck, Truck, MessageCircle,
  Send, Bot, X, Star, Flag, Sparkles, Loader2,
} from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { ListingCard } from "@/components/ui/listing-card";
import { askAi, loadListing, loadListings } from "@/lib/api-loaders";
import { apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

type ChatMessage = { role: "user" | "assistant"; text: string };

function AiAssistant({ listingTitle, price }: { listingTitle: string; price: string }) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: `Hi! I'm the Bechedaw AI Shopping Assistant. Ask me about "${listingTitle}" (${price}) or the marketplace, and I'll check live Bechedaw data to help.`,
    },
  ]);

  const suggestions = ["Is this a good price?", "What should I check before buying?", "Show similar alternatives"];

  const send = async (text: string) => {
    const q = text.trim();
    if (!q || pending) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setPending(true);
    try {
      const answer = await askAi(q);
      setMessages((m) => [...m, { role: "assistant", text: answer }]);
    } catch (err) {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          text: err instanceof Error ? err.message : "The AI assistant is unavailable right now.",
        },
      ]);
    } finally {
      setPending(false);
    }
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
                  <p className="text-xs text-slate-400">Gemini via Bechedaw API</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="max-h-[50vh] space-y-4 overflow-y-auto px-5 py-5">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-sm leading-6 ${m.role === "user" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"}`}>{m.text}</div>
                </div>
              ))}
              {pending && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking...
                </div>
              )}
            </div>
            <div className="border-t border-slate-200 px-5 py-3">
              <div className="mb-3 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button key={s} disabled={pending} onClick={() => void send(s)} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-emerald-300 hover:text-emerald-700 disabled:opacity-50">{s}</button>
                ))}
              </div>
              <div className="flex gap-2">
                <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && void send(input)} placeholder="Ask about this product..." className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                <button disabled={pending} onClick={() => void send(input)} className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50"><Send className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ListingDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const toast = useToast();
  const [activeImg, setActiveImg] = useState(0);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [orderOpen, setOrderOpen] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [formError, setFormError] = useState("");
  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    addressLine: "",
    city: "Dhaka",
    postalCode: "",
  });

  const listingResource = useApiResource((signal) => {
    void signal;
    return loadListing(id);
  }, [id]);
  const listing = listingResource.data;

  const similarResource = useApiResource(
    (signal) =>
      loadListings(
        { categoryId: listing?.categoryId, limit: 5, sort: "newest" },
        signal
      ),
    [listing?.categoryId]
  );
  const similar = (similarResource.data?.items || []).filter((l) => l.id !== id).slice(0, 4);

  const requireLogin = () => {
    if (!getSession()) {
      router.push("/login");
      return false;
    }
    return true;
  };

  const saveWishlist = async () => {
    if (!requireLogin() || !listing) return;
    setActionError("");
    try {
      await apiFetch("/api/v1/users/me/wishlist", {
        method: "POST",
        body: { listingId: listing.id },
      });
      setNotice("Saved to your wishlist.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to save listing.");
    }
  };

  const startConversation = async () => {
    if (!requireLogin() || !listing) return;
    setActionError("");
    try {
      await apiFetch("/api/v1/conversations", {
        method: "POST",
        body: { listingId: listing.id },
      });
      setNotice("Conversation started with the seller. Check your notifications for updates.");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to start conversation.");
    }
  };

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing) return;
    if (!getSession()) {
      toast.error("Please sign in to place an order.");
      router.push("/login");
      return;
    }
    const fullName = shipping.fullName.trim();
    const phone = shipping.phone.trim();
    const addressLine = shipping.addressLine.trim();
    const city = shipping.city.trim();
    const postalCode = shipping.postalCode.trim();
    const fieldError =
      fullName.length < 2 || fullName.length > 120 ? "Full name must be 2-120 characters." :
      phone.length < 6 || phone.length > 30 ? "Phone must be 6-30 characters." :
      addressLine.length < 5 || addressLine.length > 300 ? "Address line must be 5-300 characters." :
      city.length < 2 || city.length > 100 ? "City must be 2-100 characters." :
      "";
    if (fieldError) {
      setFormError(fieldError);
      return;
    }
    setOrdering(true);
    setActionError("");
    setFormError("");
    try {
      const order = await apiFetch<{ _id?: string; id?: string }>("/api/v1/orders", {
        method: "POST",
        body: {
          listingId: listing.id,
          shippingAddress: {
            fullName,
            phone,
            addressLine,
            city,
            ...(postalCode ? { postalCode } : {}),
            country: "Bangladesh",
          },
        },
      });
      const orderId = order?._id || order?.id || "";
      setOrderOpen(false);
      setNotice(`Order placed successfully${orderId ? ` (#${orderId.slice(-8).toUpperCase()})` : ""}. Redirecting to payment...`);
      toast.success("Order placed successfully! Redirecting to payment...");

      if (orderId) {
        try {
          const payment = await apiFetch<{ gatewayUrl?: string }>("/api/v1/payments/sslcommerz/initiate", {
            method: "POST",
            body: { orderId },
          });
          if (payment?.gatewayUrl) {
            window.location.href = payment.gatewayUrl;
            return;
          }
        } catch (payErr) {
          const payMsg = payErr instanceof Error ? payErr.message : "Payment gateway could not be started.";
          toast.error(payMsg + " You can pay from the order page.");
          router.push(`/dashboard/user/orders/${orderId}?pay=1`);
          return;
        }
        router.push(`/dashboard/user/orders/${orderId}?pay=1`);
        return;
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to place order.";
      setActionError(msg);
      setFormError(msg);
      toast.error(msg);
    } finally {
      setOrdering(false);
    }
  };

  if (listingResource.loading) {
    return <div className="mx-auto max-w-7xl px-4 py-16"><LoadingState label="Loading listing..." /></div>;
  }
  if (listingResource.error) {
    return <div className="mx-auto max-w-7xl px-4 py-16"><ErrorState message={listingResource.error} onRetry={listingResource.reload} /></div>;
  }
  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Listing not found</h1>
        <p className="mt-2 text-slate-600">The listing you&apos;re looking for may have been removed or doesn&apos;t exist.</p>
        <Link href="/listings" className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white">
          Back to listings
        </Link>
      </div>
    );
  }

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
              <img src={listing.images[activeImg] || listing.images[0]} alt={listing.title} className="h-full w-full object-cover" />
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
            <span>Posted {formatDate(listing.postedAt)}</span>
          </div>

          <div className="mt-6 flex items-end gap-3">
            <p className="text-3xl font-bold text-slate-900">{formatBDT(listing.price)}</p>
            {listing.originalPrice && <p className="mb-1 text-base text-slate-400 line-through">{formatBDT(listing.originalPrice)}</p>}
            {listing.originalPrice && <span className="mb-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600">Save {Math.round((1 - listing.price / listing.originalPrice) * 100)}%</span>}
          </div>

          <p className="mt-6 leading-7 text-slate-600">{listing.description}</p>

          {notice && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
          {actionError && <p className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{actionError}</p>}

          <div className="mt-8 space-y-3">
            <button onClick={() => { setActionError(""); setOrderOpen(true); }} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800">Buy Now / Place Order</button>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => void startConversation()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><MessageCircle className="h-4 w-4" /> Chat with Seller</button>
              <button onClick={() => void saveWishlist()} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Heart className="h-4 w-4" /> Save</button>
            </div>
            <AiAssistant listingTitle={listing.title} price={formatBDT(listing.price)} />
          </div>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">{listing.sellerName.charAt(0)}</span>
                <div>
                  <p className="flex items-center gap-1.5 font-semibold text-slate-900">{listing.sellerName}{listing.sellerVerified && <BadgeCheck className="h-4 w-4 text-emerald-500" />}</p>
                  <p className="flex items-center gap-1 text-sm text-slate-500"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {listing.sellerRating > 0 ? `${listing.sellerRating} rating Â· ` : ""}Verified seller</p>
                </div>
              </div>
              <button onClick={() => void navigator.clipboard?.writeText(window.location.href)} className="text-sm font-medium text-slate-500 hover:text-slate-900" aria-label="Copy link"><Share2 className="h-4 w-4" /></button>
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

      {orderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <form onSubmit={placeOrder} className="w-full max-w-md space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Place order</h2>
              <button type="button" onClick={() => { setOrderOpen(false); setFormError(""); }} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"><X className="h-5 w-5" /></button>
            </div>
            <p className="text-sm text-slate-600">{listing.title} · {formatBDT(listing.price)}</p>
            {([
              { field: "fullName", label: "Full name", minLength: 2, maxLength: 120, required: true },
              { field: "phone", label: "Phone", minLength: 6, maxLength: 30, required: true },
              { field: "addressLine", label: "Address line", minLength: 5, maxLength: 300, required: true },
              { field: "city", label: "City", minLength: 2, maxLength: 100, required: true },
              { field: "postalCode", label: "Postal code (optional)", minLength: undefined, maxLength: 20, required: false },
            ] as const).map(({ field, label, minLength, maxLength, required }) => (
              <div key={field}>
                <label className="mb-1 block text-xs font-semibold text-slate-700">{label}</label>
                <input
                  required={required}
                  minLength={minLength}
                  maxLength={maxLength}
                  value={shipping[field]}
                  onChange={(e) => { setShipping((s) => ({ ...s, [field]: e.target.value })); setFormError(""); }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
                {field === "addressLine" && <p className="mt-1 text-[11px] text-slate-500">Minimum 5 characters.</p>}
              </div>
            ))}
            {formError && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{formError}</p>}
            <button disabled={ordering} type="submit" className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60">
              {ordering ? "Placing order..." : "Confirm order & pay"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}





