"use client";

import Link from "next/link";
import { useState } from "react";
import { Store, BadgeCheck, ShieldCheck, Clock, CheckCircle2, Upload, ArrowRight } from "lucide-react";

const steps = [
  { icon: Store, title: "Apply", desc: "Submit your business details and verification document." },
  { icon: Clock, title: "Admin review", desc: "Our team reviews your application for community safety." },
  { icon: BadgeCheck, title: "Start selling", desc: "Once approved, list items and manage orders from your dashboard." },
];

export function BecomeSellerForm() {
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [nid, setNid] = useState("");
  const [category, setCategory] = useState("Electronics");
  const [description, setDescription] = useState("");
  const [docName, setDocName] = useState("");
  const [agree, setAgree] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "submitted" | "error">("idle");
  const [error, setError] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!agree) { setError("Please confirm the information is accurate and agree to the seller terms."); setStatus("error"); return; }
    setStatus("loading");
    setTimeout(() => setStatus("submitted"), 800);
  };

  if (status === "submitted") {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center sm:p-12">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <Clock className="h-7 w-7" />
          </span>
          <p className="mt-5 inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">Status: Pending review</p>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Seller application submitted</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-700">
            Thanks, <span className="font-medium text-slate-900">{businessName || "seller"}</span>. Your application is pending admin approval.
            You&apos;ll be able to create listings once an admin approves your seller account.
          </p>
          <div className="mx-auto mt-6 max-w-sm rounded-2xl border border-amber-200 bg-white/80 p-4 text-left text-sm">
            <p className="font-semibold text-slate-900">Application summary</p>
            <dl className="mt-3 space-y-2 text-slate-600">
              <div className="flex justify-between gap-4"><dt>Business</dt><dd className="font-medium text-slate-800">{businessName}</dd></div>
              <div className="flex justify-between gap-4"><dt>Category</dt><dd className="font-medium text-slate-800">{category}</dd></div>
              <div className="flex justify-between gap-4"><dt>Document</dt><dd className="font-medium text-slate-800">{docName || "Provided"}</dd></div>
            </dl>
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/buyer/dashboard" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800">
              Go to dashboard <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/listings" className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
              Browse listings
            </Link>
          </div>
          <p className="mt-5 text-xs text-slate-500">Demo only. Real applications will be reviewed via the admin dashboard.</p>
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
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="businessName" className="block text-sm font-medium text-slate-800">Business / seller name *</label>
                  <input id="businessName" required value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Rahim's Gadgets"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-slate-800">Phone number *</label>
                  <input id="phone" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="nid" className="block text-sm font-medium text-slate-800">NID / document number *</label>
                  <input id="nid" required value={nid} onChange={(e) => setNid(e.target.value)} placeholder="National ID or document no."
                    className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                </div>
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-slate-800">Main product category</label>
                  <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
                    {["Electronics", "Furniture", "Vehicles", "Books", "Fashion", "Home Appliances", "Other"].map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-slate-800">Business description *</label>
                <textarea id="description" required rows={4} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What do you plan to sell? Mention item types and condition."
                  className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-800">Verification document (NID / Trade license) *</label>
                <label className="mt-2 flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 hover:bg-slate-100">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white text-slate-600 ring-1 ring-slate-200">
                    <Upload className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800">{docName || "Click to upload a document"}</p>
                    <p className="text-xs text-slate-500">PNG, JPG or PDF (demo - file is not uploaded)</p>
                  </div>
                  <input type="file" className="hidden" accept=".png,.jpg,.jpeg,.pdf" onChange={(e) => setDocName(e.target.files?.[0]?.name || "")} />
                </label>
              </div>

              <label className="flex items-start gap-2 text-sm text-slate-600">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-emerald-600" />
                <span>I confirm this information is accurate and I agree to the seller terms and community guidelines.</span>
              </label>

              {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">Applications are reviewed by an admin before approval.</p>
                <button type="submit" disabled={status === "loading"} className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-70">
                  {status === "loading" ? "Submitting..." : "Submit application"} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
