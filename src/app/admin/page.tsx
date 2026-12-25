"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function AdminRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/dashboard/admin"); }, [router]);
  return <div className="p-8 text-sm text-slate-600">Opening admin dashboard...</div>;
}
