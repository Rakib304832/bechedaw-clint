import { RoleGate } from "@/components/dashboard/role-gate";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const metadata = {
  title: "Dashboard — Bechedaw",
  description: "Buyer, seller and admin dashboards for Bechedaw.",
};

/**
 * ⚠️ DEMO-ONLY GUARD — Client-side role checks are NOT security.
 * The admin area must be verified on a server in production.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGate allow={["buyer", "seller", "admin"]}>
      <DashboardShell>{children}</DashboardShell>
    </RoleGate>
  );
}
