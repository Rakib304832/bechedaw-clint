import { RoleGate } from "@/components/dashboard/role-gate";

/** Seller-only demo guard (client-side, not real security). */
export default function SellerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGate allow={["seller"]}>{children}</RoleGate>;
}
