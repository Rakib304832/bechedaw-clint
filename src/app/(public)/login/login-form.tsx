"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail, Lock, Eye, EyeOff, LogIn, Store, ShieldCheck, ArrowRight, AlertTriangle,
} from "lucide-react";
import { GoogleIcon } from "@/components/ui/google-icon";
import {
  dashboardHrefForRole,
  getSession,
  saveSession,
  signInWithGoogle,
  signInWithPassword,
  type DemoRole,
} from "@/lib/mock-auth";

/** Demo credentials shown for preview only. Mock auth — not real security. */
const DEMO_ACCOUNTS: { role: DemoRole; label: string; email: string; password: string; icon: typeof Mail; cls: string }[] = [
  { role: "buyer", label: "Buyer", email: "buyer@bechedaw.demo", password: "demo1234", icon: Mail, cls: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100" },
  { role: "seller", label: "Seller", email: "seller@bechedaw.demo", password: "demo1234", icon: Store, cls: "bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100" },
  { role: "admin", label: "Admin", email: "admin@bechedaw.demo", password: "demo1234", icon: ShieldCheck, cls: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100" },
];

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getSession();
    if (session) router.replace(dashboardHrefForRole(session.role));
  }, [router]);

  const finish = (role: DemoRole, nextEmail: string, name?: string) => {
    sessionStorage.setItem("bechedaw.demo.recent", JSON.stringify({ role, email: nextEmail, name }));
    router.push(dashboardHrefForRole(role));
    router.refresh();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const session = signInWithPassword(email, password);
    if (!session) {
      setError("Incorrect email or password for this demo account.");
      return;
    }
    saveSession(session);
    finish(session.role, session.email, session.name);
  };

  const handleDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    const session = signInWithPassword(account.email, account.password);
    if (!session) return;
    saveSession(session);
    finish(session.role, session.email, session.name);
  };

  const handleGoogle = () => {
    const role: DemoRole = "buyer";
    const session = signInWithGoogle(role);
    saveSession(session);
    finish(role, session.email, session.name);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
        <p className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" />
          <span><strong>Demo mode:</strong> authentication is mocked in your browser only. No real account is created and no data is sent anywhere.</span>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="email" type="email" required autoComplete="email" value={email}
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-slate-700">Password</label>
            <Link href="/forgot-password" className="text-xs font-medium text-emerald-700 hover:text-emerald-800">Forgot password?</Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="password" type={showPassword ? "text" : "password"} required autoComplete="current-password" value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-12 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-emerald-600" />
          Remember me for 30 days
        </label>

        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

        <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700">
          <LogIn className="h-4 w-4" /> Sign in
        </button>
      </form>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-slate-400">or continue with</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <button onClick={handleGoogle} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
        <GoogleIcon /> Continue with Google
      </button>
      <p className="-mt-3 text-center text-[11px] text-slate-400">Demo Google sign-in — no real Google account is used.</p>

      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Demo accounts (click to sign in)</p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_ACCOUNTS.map((a) => {
            const Icon = a.icon;
            return (
              <button key={a.role} onClick={() => handleDemo(a)} className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-3 text-xs font-semibold transition ${a.cls}`}>
                <Icon className="h-4 w-4" /> {a.label}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-500">All demo passwords: <code className="rounded bg-white px-1 py-0.5">demo1234</code></p>
      </div>

      <p className="text-center text-sm text-slate-600">
        New to Bechedaw? <Link href="/register" className="font-semibold text-emerald-700 hover:text-emerald-800">Create an account <ArrowRight className="inline h-3.5 w-3.5" /></Link>
      </p>
    </div>
  );
}
