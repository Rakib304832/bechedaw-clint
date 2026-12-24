"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboardHrefForRole, ensureVerifiedSession } from "@/lib/auth";

/** /dashboard is only a dispatcher — no public role picker or admin card. */
export default function DashboardIndexPage() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    void ensureVerifiedSession().then((session) => {
      if (active) {
        router.replace(session ? dashboardHrefForRole(session.role) : "/login");
      }
    });
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-600">
      Opening your dashboard…
    </div>
  );
}
