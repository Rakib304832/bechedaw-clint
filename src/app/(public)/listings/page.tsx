import { Suspense } from "react";
import { ListingsClient } from "./listings-client";

export const metadata = {
  title: "Browse Listings",
  description: "Search and filter verified pre-owned listings on Bechedaw.com.",
};

export default function ListingsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-16 text-slate-500">Loading listings...</div>}>
      <ListingsClient />
    </Suspense>
  );
}
