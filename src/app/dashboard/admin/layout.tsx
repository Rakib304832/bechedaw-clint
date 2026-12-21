import { RoleGate } from "@/components/dashboard/role-gate";

/**
 * ⚠️ DEMO CLIENT GUARD — NOT SECURITY.
 * Real admin protection must verify the session on the server.
 * This guard prevents casual navigation to admin pages by non-admin demo roles.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <RoleGate allow={["admin"]}>{children}</RoleGate>;
}
