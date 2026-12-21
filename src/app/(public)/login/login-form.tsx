"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff, LogIn, ShieldCheck, Store, User, ArrowRight } from "lucide-react";

type DemoRole = "user" | "seller" | "admin";

const demoAccounts: { role: DemoRole; label: string; email: string; href: string; icon: typeof User; note: string }[] = [
  { role: "user", label: "Buyer", email: "buyer@bechedaw.demo", href: "/dashboard/user", icon: User, note: "Browse, order, review" },
  { role: "seller", label: "Seller", email: "seller@bechedaw.demo", href: "/dashboard/seller", icon: Store, note: "List items, manage sales" },
  { role: "admin", label: "Admin", email: "admin@bechedaw.demo", href: "/dashboard/admin", icon: ShieldCheck, note: "Moderate & manage platform" },
];

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [selectedRole, setSelectedRole] = useState<DemoRole>("user");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setTimeout(() => setStatus("success"), 700);
  };

  const activeDemo = demoAccounts.find((d) => d.role === selectedRole)!;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
        <div className="mx-auto w-full max-w-md">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">Welcome back</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Log in to Bechedaw</h1>
          <p className="mt-3 text-slate-600">
            Access your dashboard, track orders, and manage your listings.
          </p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-800">Email address</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-sm font-medium text-slate-800">Password</label>
                <button type="button" className="text-xs font-medium text-emerald-700 hover:text-emerald-800">
                  Forgot password?
                </button>
              </div>
              <div className="relative mt-2">
                <input
                  id="password"
                  type={showPw ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-11 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  aria-label={showPw ? "Hide password" : "Show password"}
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-emerald-600" />
              Remember me
            </label>

            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-70"
            >
              <LogIn className="h-4 w-4" />
              {status === "loading" ? "Signing in..." : "Sign in"}
            </button>
          </form>

          {status === "success" && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <p className="font-semibold">Demo sign-in ready</p>
              <p className="mt-1 text-emerald-700">
                This is a client-only demo (no backend connected). Continue to a dashboard preview:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {demoAccounts.map((d) => (
                  <Link key={d.role} href={d.href} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 ring-1 ring-emerald-200 hover:bg-emerald-100">
                    {d.label} dashboard <ArrowRight className="h-3 w-3" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <p className="mt-6 text-sm text-slate-600">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-emerald-700 hover:text-emerald-800">
              Create one
            </Link>
          </p>
        </div>

        <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
          <p className="text-sm font-semibold text-slate-900">Try a demo role</p>
          <p className="mt-1 text-sm text-slate-600">
            Preview the platform as a Buyer, Seller, or Admin (no real auth).
          </p>

          <div className="mt-5 space-y-3">
            {demoAccounts.map((d) => {
              const Icon = d.icon;
              const active = selectedRole === d.role;
              return (
                <button
                  key={d.role}
                  type="button"
                  onClick={() => { setSelectedRole(d.role); setEmail(d.email); setPassword("demo1234"); }}
                  className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${active ? "border-emerald-300 bg-white shadow-sm ring-2 ring-emerald-100" : "border-slate-200 bg-white/70 hover:bg-white"}`}
                >
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${active ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">{d.label}</p>
                    <p className="text-xs text-slate-500">{d.note}</p>
                  </div>
                  <span className={`h-4 w-4 rounded-full border ${active ? "border-emerald-500 bg-emerald-500" : "border-slate-300"}`} />
                </button>
              );
            })}
          </div>

          <Link
            href={activeDemo.href}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Open {activeDemo.label} dashboard <ArrowRight className="h-4 w-4" />
          </Link>

          <p className="mt-4 text-center text-[11px] text-slate-400">
            Demo only. Real authentication will be connected to the backend.
          </p>
        </div>
      </div>
    </div>
  );
}
