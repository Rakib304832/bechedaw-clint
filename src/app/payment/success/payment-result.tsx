"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, XCircle, Clock3, ArrowRight } from "lucide-react";
import { loadOrder } from "@/lib/api-loaders";
import { formatBDT } from "@/lib/format";

function PaymentResultInner({ mode }: { mode: "success" | "fail" | "cancel" }) {
  const sp = useSearchParams();
  const orderId = sp.get("orderId") || sp.get("tran_id") || "";
  const [status, setStatus] = useState<"loading" | "paid" | "pending" | "failed">("loading");
  const [amount, setAmount] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const checkStatus = async (active: boolean) => {
    if (!orderId) { if (active) setStatus(mode === "success" ? "pending" : "failed"); return; }
    try {
      const order = await loadOrder(orderId);
      if (!active) return;
      if (order) { setAmount(order.amount); setStatus(order.paymentStatus === "paid" ? "paid" : "pending"); }
      else setStatus(mode === "success" ? "pending" : "failed");
    } catch { if (active) setStatus(mode === "success" ? "pending" : "failed"); }
  };

  useEffect(() => {
    let active = true;
    void checkStatus(active);
    // IPN/validation can land a moment after the browser returns from the gateway.
    const timer = mode === "success" ? setTimeout(() => { if (active) void checkStatus(active); }, 2500) : undefined;
    return () => { active = false; if (timer) clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId, mode]);

  const refresh = async () => {
    setRefreshing(true);
    await checkStatus(true);
    setRefreshing(false);
  };

  const paid = status === "paid";
  const verifying = mode === "success" && status === "pending";
  const Icon = paid ? CheckCircle2 : verifying || mode === "cancel" ? Clock3 : XCircle;
  const tone = paid ? "text-emerald-600 bg-emerald-100" : verifying || mode === "cancel" ? "text-amber-600 bg-amber-100" : "text-rose-600 bg-rose-100";
  const title = paid ? "Payment received" : verifying ? "Confirming your payment" : mode === "cancel" ? "Payment cancelled" : "Payment failed";
  const body = paid
    ? "Your payment has been verified by the server. The seller will be notified to confirm and ship your order."
    : verifying
    ? "Waiting for server-side verification from the payment gateway. Do not pay again; refresh to check the latest status."
    : mode === "cancel"
    ? "You cancelled the payment. Your order is still pending and you can pay again from the order details page."
    : "The payment could not be completed. You can try again from your order details page.";

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-8 w-8" /></span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-emerald-600">Payment status</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{title}</h1>
      <p className="mt-4 max-w-lg text-slate-600">{body}</p>
      {amount !== null && <p className="mt-4 rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800">Amount: {formatBDT(amount)}</p>}
      {orderId && <p className="mt-2 text-xs text-slate-500">Order ID: {orderId}</p>}
      {verifying && <button onClick={() => void refresh()} disabled={refreshing} className="mt-4 text-sm font-semibold text-emerald-700 underline hover:text-emerald-800 disabled:opacity-50">{refreshing ? "Checking..." : "Check payment status"}</button>}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        {orderId ? (
          <Link href={`/dashboard/user/orders/${orderId}`} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800">View order <ArrowRight className="h-4 w-4" /></Link>
        ) : (
          <Link href="/dashboard/user/orders" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800">My orders <ArrowRight className="h-4 w-4" /></Link>
        )}
        <Link href="/listings" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Continue shopping</Link>
      </div>
    </div>
  );
}

export function PaymentResultPage({ mode }: { mode: "success" | "fail" | "cancel" }) {
  return <Suspense fallback={<div className="flex min-h-[70vh] items-center justify-center text-sm text-slate-500">Loading payment status...</div>}><PaymentResultInner mode={mode} /></Suspense>;
}
