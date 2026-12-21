"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardHrefForRole, getSession } from "@/lib/mock-auth";

/** /dashboard is only a dispatcher — no public role picker or admin card. */
export default function DashboardIndexPage() {
  const router = useRouter();

  useEffect(() => {
    const session = getSession();
    router.replace(session ? dashboardHrefForRole(session.role) : "/login");
  }, [router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-600">
      Opening your dashboard…
    </div>
  );
}
