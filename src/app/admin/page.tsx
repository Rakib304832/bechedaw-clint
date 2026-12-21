"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** /admin is an alias — the guarded admin area lives at /dashboard/admin. */
export default function AdminAliasPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/dashboard/admin");
  }, [router]);
  return <div className="p-8 text-sm text-slate-600">Opening admin dashboard…</div>;
}
