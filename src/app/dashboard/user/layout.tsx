import { RoleGate } from "@/components/dashboard/role-gate";

/** Buyer dashboard guard. Approved sellers can also buy and access these pages. */
export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  return <RoleGate allow={["buyer", "seller"]}>{children}</RoleGate>;
}
