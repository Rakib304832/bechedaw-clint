import type { Metadata } from "next";
import { CreateListingForm } from "./create-listing-form";

export const metadata: Metadata = {
  title: "Create Listing",
  description: "List a pre-owned item for sale on Bechedaw.com.",
};

export default function CreateListingPage() {
  return <CreateListingForm />;
}
