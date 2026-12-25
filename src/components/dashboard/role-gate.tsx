"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import {
  dashboardHrefForRole,
  ensureVerifiedSession,
  type AppRole,
} from "@/lib/auth";
import { useAuthSession, useHydrated } from "@/lib/use-auth-session";

/**
 * Client navigation guard backed by the server-verified `/api/v1/auth/me`.
 * The JWT is verified against the API on mount, so browser-stored role claims
 * are never trusted on their own. Backend middleware remains the real security
 * boundary for every protected endpoint.
 */
export function RoleGate({
  allow,
  children,
}: {
  allow: AppRole[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const session = useAuthSession();
  const hydrated = useHydrated();
  const [verifying, setVerifying] = useState(true);

  useEffect(() => {
    if (!hydrated) return;
    let active = true;
    void ensureVerifiedSession().finally(() => {
      if (active) setVerifying(false);
    });
    return () => {
      active = false;
    };
  }, [hydrated]);

  const allowed = !!session && allow.includes(session.role);

  useEffect(() => {
    if (hydrated && !verifying) {
      if (!session) {
        router.replace("/login");
      } else if (!allowed) {
        router.replace("/unauthorized");
      } else if (
        allow.includes("seller") &&
        session.role === "seller" &&
        session.sellerStatus !== "approved"
      ) {
        // A pending seller cannot use seller tools yet.
        router.replace("/dashboard/user/become-seller");
      }
    }
  }, [hydrated, verifying, allowed, session, allow, router]);

  if (!hydrated || verifying || !allowed) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <div>
          <p className="text-lg font-semibold text-slate-900">
            {!hydrated || verifying ? "Verifying your session..." : "Checking access..."}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {session && !allowed
              ? "You don't have access to this area. Redirecting..."
              : "Confirming your account with the Bechedaw API."}
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
