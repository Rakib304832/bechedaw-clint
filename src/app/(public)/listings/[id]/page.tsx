import { Suspense } from "react";
import { LoadingState } from "@/components/ui/api-state";
import { ListingDetailClient } from "./listing-detail-client";

export const metadata = {
  title: "Listing Details",
  description: "View verified pre-owned listings and ask the Bechedaw AI assistant.",
};

async function ListingDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ListingDetailClient id={id} />;
}

export default function ListingDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16">
          <LoadingState label="Loading listing…" />
        </div>
      }
    >
      <ListingDetails params={params} />
    </Suspense>
  );
}
