"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import type { DemoRole } from "@/lib/mock-auth";
import { useDemoSession, useHydrated } from "@/lib/use-demo-session";

/**
 * ⚠️ DEMO-ONLY CLIENT GUARD — NOT REAL SECURITY.
 * Anyone can bypass this by editing browser storage. Real role verification
 * must happen on the server. See src/lib/mock-auth.ts.
 */
export function RoleGate({
  allow,
  children,
}: {
  allow: DemoRole[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const session = useDemoSession();
  const hydrated = useHydrated();
  const allowed = !!session && allow.includes(session.role);

  useEffect(() => {
    if (hydrated && !allowed) router.replace("/login");
  }, [hydrated, allowed, router]);

  if (!allowed) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <div>
          <p className="text-lg font-semibold text-slate-900">Checking access…</p>
          <p className="mt-1 text-sm text-slate-600">
            {session ? "You don't have access to this area. Redirecting…" : "Demo guard — redirecting if needed."}
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
