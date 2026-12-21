"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, User, Store, ArrowRight, CheckCircle2 } from "lucide-react";

type Role = "buyer" | "seller";

export function RegisterForm() {
  const [role, setRole] = useState<Role>("buyer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [agree, setAgree] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Passwords do not match.");
      setStatus("error");
      return;
    }
    if (!agree) {
      setError("Please agree to the Terms and Privacy Policy.");
      setStatus("error");
      return;
    }
    setStatus("loading");
    setTimeout(() => setStatus("success"), 800);
  };

  if (status === "success") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-center sm:p-12">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-7 w-7" />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">Account created (demo)</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
            Welcome to Bechedaw, <span className="font-medium text-slate-800">{name || "there"}</span>! Your{" "}
            <span className="font-medium text-slate-800">{role === "seller" ? "seller" : "buyer"}</span> account is ready in this demo.
            {role === "seller" ? " Next, submit your seller application for admin review." : " You can start exploring listings right away."}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {role === "seller" ? (
              <Link href="/become-seller" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800">
                Apply to become a seller <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link href="/listings" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800">
                Browse listings <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link href={role === "seller" ? "/dashboard/seller" : "/dashboard/user"} className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50">
              Go to dashboard
            </Link>
          </div>
          <p className="mt-5 text-xs text-slate-500">Demo only. Real registration will be connected to the backend.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-start">
        <div className="mx-auto w-full max-w-md">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">Join the community</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Create your account</h1>
          <p className="mt-3 text-slate-600">
            Buy with confidence or start selling your pre-owned goods on Bechedaw.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <div>
              <p className="block text-sm font-medium text-slate-800">I want to</p>
              <div className="mt-2 grid grid-cols-2 gap-3">
                {([
                  { value: "buyer" as const, label: "Buy items", icon: User, note: "Shop pre-owned goods" },
                  { value: "seller" as const, label: "Sell items", icon: Store, note: "List & earn" },
                ]).map((opt) => {
                  const Icon = opt.icon;
                  const active = role === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRole(opt.value)}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition ${active ? "border-emerald-300 bg-emerald-50/60 ring-2 ring-emerald-100" : "border-slate-200 bg-white hover:bg-slate-50"}`}
                    >
                      <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{opt.label}</p>
                        <p className="text-[11px] text-slate-500">{opt.note}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-800">Full name</label>
              <input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-800">Email address</label>
                <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-slate-800">Phone number</label>
                <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+880 1XXX-XXXXXX"
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-800">Password</label>
              <div className="relative mt-2">
                <input id="password" type={showPw ? "text" : "password"} required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-11 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
                <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" aria-label={showPw ? "Hide password" : "Show password"}>
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="confirm" className="block text-sm font-medium text-slate-800">Confirm password</label>
              <input id="confirm" type={showPw ? "text" : "password"} required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter your password"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </div>

            <label className="flex items-start gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-emerald-600" />
              <span>
                I agree to the <Link href="/terms" className="font-medium text-emerald-700 hover:text-emerald-800">Terms of Service</Link> and <Link href="/privacy" className="font-medium text-emerald-700 hover:text-emerald-800">Privacy Policy</Link>.
              </span>
            </label>

            {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

            <button type="submit" disabled={status === "loading"} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-70">
              {status === "loading" ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-slate-600">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-emerald-700 hover:text-emerald-800">Log in</Link>
          </p>
        </div>

        <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-gradient-to-b from-emerald-50/70 to-white p-6 sm:p-8">
          <p className="text-sm font-semibold text-slate-900">What you get with Bechedaw</p>
          <ul className="mt-5 space-y-4">
            {[
              { title: "Verified marketplace", desc: "Moderated listings and reviewed sellers keep trades safe." },
              { title: "Secure payments", desc: "Server-verified transactions protect buyers and sellers." },
              { title: "AI shopping assistant", desc: "Get grounded help comparing pre-owned items before you buy." },
              { title: "Track every order", desc: "Clear order status from purchase to delivery and review." },
            ].map((item) => (
              <li key={item.title} className="flex gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="text-sm text-slate-600">{item.desc}</p>
                </div>
              </li>
            ))}
          </ul>
          {role === "seller" && (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-4">
              <p className="text-sm font-semibold text-slate-900">Selling on Bechedaw?</p>
              <p className="mt-1 text-sm text-slate-600">
                After creating your account, you&apos;ll submit a quick seller application for admin approval before listing items.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
