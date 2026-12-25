"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export default function SellerDashboardRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace("/dashboard/seller"); }, [router]);
  return <div className="p-8 text-sm text-slate-600">Opening seller dashboard...</div>;
}
