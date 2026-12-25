"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CreditCard, ReceiptText, ShieldCheck, Truck, PackageCheck, XCircle } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadOrder } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";

export default function BuyerOrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = String(params?.id || "");
  const sp = useSearchParams();
  const toast = useToast();
  const resource = useApiResource((signal) => loadOrder(id, signal), [id]);
  const order = resource.data;
  const [paying, setPaying] = useState<"sslcommerz" | "stripe" | "">("");
  const [error, setError] = useState("");

  useEffect(() => { void sp; }, [sp]);

  const canPay = !!order && order.paymentStatus !== "paid" && order.paymentStatus !== "refunded" && order.status !== "cancelled" && order.status !== "refunded";

  const paySSL = async () => {
    if (!order) return;
    setPaying("sslcommerz"); setError("");
    try {
      const data = await apiFetch<{ gatewayUrl?: string }>(`/api/v1/payments/sslcommerz/initiate`, { method: "POST", body: { orderId: order.id } });
      if (!data.gatewayUrl) throw new Error("Payment gateway URL was not returned.");
      window.location.href = data.gatewayUrl;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to start SSLCommerz payment.";
      setError(msg); toast.error(msg); setPaying("");
    }
  };

  const payStripe = async () => {
    if (!order) return;
    const pk = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
    if (!pk) { const msg = "Stripe publishable key is not configured on the client (NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY). Use SSLCommerz or add the key."; setError(msg); toast.error(msg); return; }
    setPaying("stripe"); setError("");
    try {
      const data = await apiFetch<{ clientSecret?: string }>(`/api/v1/payments/stripe/initiate`, { method: "POST", body: { orderId: order.id } });
      if (!data.clientSecret) throw new Error("Stripe client secret was not returned.");
      setError("Stripe PaymentIntent was created on the server, but this build does not include Stripe.js confirmation UI. Use SSLCommerz for now, or add Stripe.js confirmation.");
      toast.info("Stripe intent created. Use SSLCommerz or add Stripe.js confirmation.");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to start Stripe payment.";
      setError(msg); toast.error(msg);
    } finally { setPaying(""); }
  };

  return (
    <div>
      <div className="mb-4">
        <Link href="/dashboard/user/orders" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"><ArrowLeft className="h-4 w-4" /> Back to orders</Link>
      </div>
      <PageHeader eyebrow="Buyer dashboard" title="Order details" description="Review your order, pay securely, and track status." />
      {resource.loading && <LoadingState label="Loading order..." />}
      {resource.error && <ErrorState message={resource.error} onRetry={resource.reload} />}
      {!resource.loading && !resource.error && !order && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center"><p className="text-lg font-semibold text-slate-900">Order not found</p><p className="mt-2 text-sm text-slate-600">This order may not exist or you may not have access.</p></div>
      )}
      {order && (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                <div><p className="font-semibold text-slate-900">Order #{order.id}</p><p className="mt-1 text-xs text-slate-500">Placed {formatDate(order.date)}</p></div>
                <div className="flex items-center gap-2"><StatusBadge status={order.status} /><StatusBadge status={order.paymentStatus} /></div>
              </div>
              <div className="flex flex-col gap-5 p-5 sm:flex-row">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={order.listingImage} alt="" className="h-32 w-32 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-semibold text-slate-900">{order.listingTitle}</p>
                  <p className="mt-1 text-sm text-slate-600">Sold by {order.sellerName}</p>
                  <p className="mt-4 text-2xl font-bold text-slate-900">{formatBDT(order.amount)}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link href={`/listings/${order.listingId}`} className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">View listing</Link>
                    {order.status === "delivered" && <Link href={`/dashboard/user/reviews?orderId=${order.id}`} className="text-sm font-semibold text-amber-700 hover:text-amber-800">Leave a review</Link>}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">Shipping / contact</h2>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-slate-500">Name</dt><dd className="font-medium text-slate-900">{order.shippingAddress?.fullName || order.buyerName || "—"}</dd></div>
                <div><dt className="text-slate-500">Phone</dt><dd className="font-medium text-slate-900">{order.shippingAddress?.phone || "—"}</dd></div>
                <div className="sm:col-span-2"><dt className="text-slate-500">Address</dt><dd className="font-medium text-slate-900">{[order.shippingAddress?.addressLine, order.shippingAddress?.city, order.shippingAddress?.postalCode, order.shippingAddress?.country].filter(Boolean).join(", ") || "—"}</dd></div>
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">Order timeline</h2>
              <div className="mt-4 space-y-3 text-sm">
                {[
                  { label: "Order placed", done: true, icon: ReceiptText },
                  { label: "Payment confirmed", done: order.paymentStatus === "paid", icon: CreditCard },
                  { label: "Confirmed by seller", done: ["confirmed", "shipped", "delivered"].includes(order.status), icon: ShieldCheck },
                  { label: "Shipped", done: ["shipped", "delivered"].includes(order.status), icon: Truck },
                  { label: "Delivered", done: order.status === "delivered", icon: PackageCheck },
                ].map((s) => { const Icon = s.icon; return (
                  <div key={s.label} className="flex items-center gap-3"><span className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${s.done ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"}`}><Icon className="h-4 w-4" /></span><span className={s.done ? "font-medium text-slate-900" : "text-slate-500"}>{s.label}</span></div>
                ); })}
                {order.status === "cancelled" && <div className="flex items-center gap-3 text-rose-700"><span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose-100"><XCircle className="h-4 w-4" /></span><span className="font-medium">Cancelled</span></div>}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">Payment</h2>
              <p className="mt-2 text-sm text-slate-600">Pay securely through the backend-verified payment flow.</p>
              <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm">
                <div className="flex justify-between"><span className="text-slate-500">Amount</span><span className="font-semibold text-slate-900">{formatBDT(order.amount)}</span></div>
                <div className="mt-2 flex justify-between"><span className="text-slate-500">Payment status</span><StatusBadge status={order.paymentStatus} /></div>
              </div>
              {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
              {canPay ? (
                <div className="mt-4 space-y-3">
                  <button onClick={() => void paySSL()} disabled={!!paying} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"><CreditCard className="h-4 w-4" /> {paying === "sslcommerz" ? "Redirecting..." : "Pay with SSLCommerz"}</button>
                  <button onClick={() => void payStripe()} disabled={!!paying} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-60"><CreditCard className="h-4 w-4" /> {paying === "stripe" ? "Starting..." : "Pay with Stripe"}</button>
                  <p className="text-[11px] leading-5 text-slate-500">SSLCommerz redirects to a secure hosted gateway. Stripe requires <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code> on the client.</p>
                </div>
              ) : (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{order.paymentStatus === "paid" ? "This order is paid." : "Payment is not available for this order status."}</div>
              )}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold text-slate-900">Need help?</h2>
              <p className="mt-2 text-sm text-slate-600">If there is an issue with this order, contact support.</p>
              <Link href="/contact" className="mt-4 inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800">Contact support</Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
