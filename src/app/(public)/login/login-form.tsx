"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Mail, Lock, Eye, EyeOff, LogIn, Store, ArrowRight,
} from "lucide-react";
import {
  dashboardHrefForRole,
  DEMO_ACCOUNTS,
  getSession,
  login,
  type AppRole,
} from "@/lib/auth";
import { ApiError } from "@/lib/api";

const demoStyles: Partial<Record<AppRole, { icon: typeof Mail; cls: string }>> = {
  buyer: {
    icon: Mail,
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
  },
  seller: {
    icon: Store,
    cls: "bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100",
  },
};

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getSession();
    if (session) router.replace(dashboardHrefForRole(session.role));
  }, [router]);

  const finish = (role: AppRole) => {
    router.push(dashboardHrefForRole(role));
    router.refresh();
  };

  const signIn = async (nextEmail: string, nextPassword: string) => {
    setBusy(true);
    setError("");
    try {
      const session = await login(nextEmail, nextPassword);
      finish(session.role);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.status === 0
            ? err.message
            : "Incorrect email or password, or the account is unavailable."
          : "Unable to sign in right now. Please try again.";
      setError(message);
      setBusy(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void signIn(email, password);
  };

  return (
    <div className="space-y-5">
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

        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60">
          <LogIn className="h-4 w-4" /> {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Demo accounts (click to auto-fill & sign in)</p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((account) => {
            const style = demoStyles[account.role];
            const Icon = style?.icon ?? Mail;
            return (
              <button
                key={account.role}
                type="button"
                disabled={busy}
                onClick={() => void signIn(account.email, account.password)}
                className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-3 text-xs font-semibold transition disabled:opacity-60 ${style?.cls ?? "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"}`}
              >
                <Icon className="h-4 w-4" /> {account.label}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-500">
          Buyer and seller demo accounts are available for testing (password: Demo123).
        </p>
      </div>

      <p className="text-center text-sm text-slate-600">
        New to Bechedaw? <Link href="/register" className="font-semibold text-emerald-700 hover:text-emerald-800">Create an account <ArrowRight className="inline h-3.5 w-3.5" /></Link>
      </p>
    </div>
  );
}



