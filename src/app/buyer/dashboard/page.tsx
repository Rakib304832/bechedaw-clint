"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function BuyerDashboardRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/dashboard/user"); }, [router]);
  return <div className="p-8 text-sm text-slate-600">Opening buyer dashboard...</div>;
}
