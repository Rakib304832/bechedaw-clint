import { RoleGate } from "@/components/dashboard/role-gate";

/** Buyer-only demo guard (client-side, not real security). */
export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGate allow={["buyer"]}>{children}</RoleGate>;
}
