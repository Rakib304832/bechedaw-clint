"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Store, BadgeCheck, ShieldCheck, Clock, ArrowRight, CheckCircle2, XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { loadMySellerApplication } from "@/lib/api-loaders";
import { formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

const steps = [
  { icon: Store, title: "Apply", desc: "Submit your business details and verification document." },
  { icon: Clock, title: "Admin review", desc: "Our team reviews your application for community safety." },
  { icon: BadgeCheck, title: "Start selling", desc: "Once approved, list items and manage orders from your dashboard." },
];

export function BecomeSellerForm() {
  const [businessName, setBusinessName] = useState("");
  const [nidOrDocument, setNidOrDocument] = useState("");
  const [description, setDescription] = useState("");
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const applicationResource = useApiResource((signal) => {
    void signal;
    return getSession() ? loadMySellerApplication() : Promise.resolve(null);
  }, []);
  const existing = applicationResource.data;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!getSession()) {
      setError("Please sign in before applying to become a seller.");
      return;
    }
    if (!agree) {
      setError("Please confirm the information is accurate and agree to the seller terms.");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch("/api/v1/seller-applications", {
        method: "POST",
        body: {
          businessName: businessName.trim(),
          businessDescription: description.trim(),
          nidOrDocument: nidOrDocument.trim(),
        },
      });
      setSubmitted(true);
      setShowForm(false);
      applicationResource.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit your application.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!showForm && (submitted || existing)) {
    const status = existing?.status || "pending";
    const Icon = status === "approved" ? CheckCircle2 : status === "rejected" ? XCircle : Clock;
    const tone = status === "approved"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : status === "rejected"
        ? "border-rose-200 bg-rose-50 text-rose-700"
        : "border-amber-200 bg-amber-50 text-amber-700";
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className={`rounded-3xl border p-8 text-center sm:p-12 ${tone}`}>
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-white/80">
            <Icon className="h-7 w-7" />
          </span>
          <p className="mt-5 inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold capitalize ring-1 ring-current/20">
            Status: {status}
          </p>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            {status === "approved"
              ? "You are a verified seller"
              : status === "rejected"
                ? "Application needs attention"
                : "Seller application submitted"}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-700">
            {status === "approved"
              ? "Your seller account is approved. You can now create listings and manage orders."
              : status === "rejected"
                ? "Your application was not approved. You may submit a new application with updated details."
                : `Thanks, ${existing?.businessName || businessName || "seller"}. Your application is pending admin approval (submitted ${formatDate(existing?.createdAt)}) before you can create listings.`}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href={status === "approved" ? "/seller/dashboard" : "/buyer/dashboard"} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800">
              Go to dashboard <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/listings" className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
              Browse listings
            </Link>
            {status === "rejected" && (
              <button onClick={() => setShowForm(true)} className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
                Apply again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">Sell on Bechedaw</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Become a verified seller</h1>
          <p className="mt-3 text-slate-600">
            Turn your pre-owned goods into value. Apply once, get verified by our admin team, and start listing.
          </p>

          <div className="mt-8 space-y-4">
            {steps.map((s, i) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex flex-col items-center">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                      <Icon className="h-5 w-5" />
                    </span>
                    {i < steps.length - 1 && <span className="mt-2 h-full w-px bg-slate-200" />}
                  </div>
                  <div className="pb-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Step {i + 1}</p>
                    <p className="mt-1 font-semibold text-slate-900">{s.title}</p>
                    <p className="mt-1 text-sm text-slate-600">{s.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Why verification?
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Seller verification keeps Bechedaw safe for everyone. It helps prevent fraud and builds buyer trust in the community.
            </p>
          </div>
        </div>

        <div className="lg:col-span-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">Seller application</h2>
            <p className="mt-1 text-sm text-slate-600">Tell us about your business. Fields marked * are required.</p>

            <form onSubmit={onSubmit} className="mt-6 space-y-5">
              <div>
                <label htmlFor="businessName" className="block text-sm font-medium text-slate-800">Business / seller name *</label>
                <input id="businessName" required value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Rahim's Gadgets"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>

              <div>
                <label htmlFor="nidOrDocument" className="block text-sm font-medium text-slate-800">NID / verification document number *</label>
                <input id="nidOrDocument" required value={nidOrDocument} onChange={(e) => setNidOrDocument(e.target.value)} placeholder="National ID or trade license number"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-slate-800">Business description *</label>
                <textarea id="description" required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What do you plan to sell? Mention item types and condition."
                  className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>

              <label className="flex items-start gap-2 text-sm text-slate-600">
                <input id="become-seller-form-field" name="field" aria-label="field" type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-emerald-600" />
                <span>I confirm this information is accurate and I agree to the seller terms and community guidelines.</span>
              </label>

              {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">Applications are reviewed by an admin before approval.</p>
                <button type="submit" disabled={submitting} className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-70">
                  {submitting ? "Submitting..." : "Submit application"} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
