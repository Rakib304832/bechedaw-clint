import BuyerOverview from "@/app/dashboard/user/page";
import { RoleGate } from "@/components/dashboard/role-gate";

/** Canonical buyer dashboard route (demo client guard). */
export default function BuyerDashboardPage() {
  return (
    <RoleGate allow={["buyer"]}>
      <BuyerOverview />
    </RoleGate>
  );
}
