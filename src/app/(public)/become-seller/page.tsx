import type { Metadata } from "next";
import { BecomeSellerForm } from "./become-seller-form";

export const metadata: Metadata = {
  title: "Become a Seller",
  description: "Apply to sell pre-owned goods on Bechedaw.com.",
};

export default function BecomeSellerPage() {
  return <BecomeSellerForm />;
}
