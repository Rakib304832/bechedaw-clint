"use client";
import { PageHeader } from "@/components/dashboard/ui";
import { BecomeSellerForm } from "@/app/(public)/become-seller/become-seller-form";

export default function DashboardBecomeSellerPage() {
  return (
    <div>
      <PageHeader eyebrow="Buyer dashboard" title="Become a seller" description="Apply to sell on Bechedaw. An admin will review your application." />
      <div className="-mx-4 -mt-4 sm:-mx-6 lg:-mx-8">
        <BecomeSellerForm />
      </div>
    </div>
  );
}
