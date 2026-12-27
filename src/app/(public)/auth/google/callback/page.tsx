"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle, ArrowRight } from "lucide-react";
import { completeGoogleSignIn } from "@/lib/google-auth";
import { dashboardHrefForRole } from "@/lib/auth";
import { useToast } from "@/components/ui/toast";

export default function GoogleCallbackPage() {
  const router = useRouter();
  const toast = useToast();
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const session = await completeGoogleSignIn();
        if (!active) return;
        toast.success(`Signed in as ${session.name}.`);
        router.replace(dashboardHrefForRole(session.role));
        router.refresh();
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Unable to complete Google sign-in."
        );
      }
    })();
    return () => {
      active = false;
    };
  }, [router, toast]);

  return (
    <div className="bg-slate-50 px-4 py-16">
      <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        {error ? (
          <>
            <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
            <h1 className="mt-4 text-xl font-bold text-slate-900">
              Google sign-in failed
            </h1>
            <p className="mt-2 text-sm text-slate-600">{error}</p>
            <Link
              href="/login"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Back to sign in <ArrowRight className="h-4 w-4" />
            </Link>
          </>
        ) : (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-emerald-600" />
            <h1 className="mt-4 text-xl font-bold text-slate-900">
              Completing Google sign-in
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Verifying your account and opening your dashboard...
            </p>
          </>
        )}
      </div>
    </div>
  );
}
