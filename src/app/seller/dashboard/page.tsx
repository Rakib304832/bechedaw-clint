import SellerOverview from "@/app/dashboard/seller/page";
import { RoleGate } from "@/components/dashboard/role-gate";

/** Canonical seller dashboard route (demo client guard). */
export default function SellerDashboardPage() {
  return (
    <RoleGate allow={["seller"]}>
      <SellerOverview />
    </RoleGate>
  );
}
