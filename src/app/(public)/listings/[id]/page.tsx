import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getListingById, listings } from "@/lib/mock-data";
import { ListingDetailClient } from "./listing-detail-client";

export function generateStaticParams() {
  return listings.map((l) => ({ id: l.id }));
}

export default async function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const listing = getListingById(id);

  if (!listing) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Listing not found</h1>
        <p className="mt-2 text-slate-600">The listing you&apos;re looking for may have been removed or doesn&apos;t exist.</p>
        <Link href="/listings" className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white">
          <ChevronLeft className="h-4 w-4" /> Back to listings
        </Link>
      </div>
    );
  }

  return <ListingDetailClient listing={listing} />;
}
