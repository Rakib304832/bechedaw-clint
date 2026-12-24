import Link from "next/link";
import { MapPin, Eye, BadgeCheck, Heart } from "lucide-react";
import { Card3DTilt } from "@/components/3d/product-card-tilt";
import { formatBDT } from "@/lib/format";
import type { Listing } from "@/lib/types";

const conditionStyles: Record<string, string> = {
  New: "bg-emerald-50 text-emerald-700",
  "Like New": "bg-cyan-50 text-cyan-700",
  Used: "bg-amber-50 text-amber-700",
  Refurbished: "bg-violet-50 text-violet-700",
};

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <Card3DTilt className="h-full">
      <div className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-xl">
        <Link href={`/listings/${listing.id}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
          <img
            src={listing.images[0]}
            alt={listing.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute left-3 top-3 flex gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${conditionStyles[listing.condition] || "bg-slate-100 text-slate-700"}`}>
              {listing.condition}
            </span>
          </div>
          <button
            type="button"
            aria-label="Save to wishlist"
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-rose-500"
          >
            <Heart className="h-4 w-4" />
          </button>
        </Link>
        <div className="flex flex-1 flex-col p-4">
          <div className="flex items-start justify-between gap-3">
            <p className="text-xs font-medium text-emerald-700">{listing.category}</p>
            <div className="flex items-center gap-1 text-[11px] text-slate-400">
              <Eye className="h-3.5 w-3.5" />
              {listing.views}
            </div>
          </div>
          <Link href={`/listings/${listing.id}`} className="mt-1 line-clamp-2 text-[15px] font-semibold text-slate-900 hover:text-emerald-700">
            {listing.title}
          </Link>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <MapPin className="h-3.5 w-3.5" />
            <span className="truncate">{listing.location}</span>
          </div>
          <div className="mt-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-lg font-bold text-slate-900">{formatBDT(listing.price)}</p>
              {listing.originalPrice && (
                <p className="text-xs text-slate-400 line-through">{formatBDT(listing.originalPrice)}</p>
              )}
            </div>
            <div className="text-right">
              <p className="flex items-center justify-end gap-1 text-xs font-medium text-slate-700">
                {listing.sellerName}
                {listing.sellerVerified && <BadgeCheck className="h-3.5 w-3.5 text-emerald-500" />}
              </p>
              <p className="text-[11px] text-slate-400">
                {listing.sellerRating > 0
                  ? `★ ${listing.sellerRating} seller`
                  : "Verified seller"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card3DTilt>
  );
}
