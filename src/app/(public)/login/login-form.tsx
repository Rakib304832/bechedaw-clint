"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, LogIn, Store, User, Shield, ArrowRight } from "lucide-react";
import { dashboardHrefForRole, getSession, login, saveSession, sessionFromUser, type AppRole, type AuthUser } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { GoogleSignInButton } from "@/components/ui/google-sign-in-button";

const demoStyles: Record<AppRole, { icon: typeof Mail; cls: string; label: string; hint: string }> = {
  buyer: { icon: User, label: "Buyer", hint: "Browse & order", cls: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100" },
  seller: { icon: Store, label: "Seller", hint: "Manage listings", cls: "bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-100" },
  admin: { icon: Shield, label: "Admin", hint: "Manage platform", cls: "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100" },
};

export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [demoRoles, setDemoRoles] = useState<AppRole[]>([]);

  useEffect(() => {
    const session = getSession();
    if (session) router.replace(dashboardHrefForRole(session.role));
  }, [router]);

  useEffect(() => {
    let active = true;
    fetch("/api/demo", { cache: "no-store" })
      .then((res) => res.ok ? res.json() : null)
      .then((data: { available?: boolean; roles?: AppRole[] } | null) => {
        if (active && data?.available) setDemoRoles(data.roles || []);
      })
      .catch(() => { /* demo buttons stay hidden when check fails */ });
    return () => { active = false; };
  }, []);

  const finish = (role: AppRole) => {
    router.push(dashboardHrefForRole(role));
    router.refresh();
  };

  const signIn = async (nextEmail: string, nextPassword: string) => {
    setError("");
    setBusy(true);
    try {
      const session = await login(nextEmail, nextPassword);
      toast.success(`Signed in as ${session.name}.`);
      finish(session.role);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Invalid email or password.");
      } else {
        setError(err instanceof Error ? err.message : "Unable to sign in.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return setError("Enter your email and password.");
    await signIn(email, password);
  };

  const signInDemo = async (role: AppRole) => {
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = (await res.json()) as { user?: AuthUser; token?: string; message?: string };
      if (!res.ok || !data.token || !data.user) {
        throw new Error(data.message || "Demo sign-in is unavailable.");
      }
      const session = sessionFromUser(data.user, data.token);
      saveSession(session);
      toast.success(`Signed in as demo ${role}.`);
      finish(session.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to use demo sign-in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-email" name="email"
              type="email" required autoComplete="email" value={email}
              onChange={(e) => { setEmail(e.target.value); setError(""); }}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">Password</label>
            <Link href="/forgot-password" className="text-xs font-medium text-emerald-700 hover:text-emerald-800">Forgot password?</Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-password" name="password"
              type={showPassword ? "text" : "password"} required autoComplete="current-password" value={password}
              onChange={(e) => { setPassword(e.target.value); setError(""); }}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-11 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60">
          <LogIn className="h-4 w-4" /> {busy ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">or</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleSignInButton disabled={busy} onError={setError} />
      {error && <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">{error}</p>}

      {demoRoles.length > 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Demo accounts</p>
          <p className="mt-1 text-xs text-slate-500">Click a role to sign in with the seeded demo account (Demo123).</p>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {demoRoles.map((role) => {
              const style = demoStyles[role];
              const Icon = style.icon;
              return (
                <button
                  key={role}
                  type="button"
                  disabled={busy}
                  onClick={() => void signInDemo(role)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition disabled:opacity-50 ${style.cls}`}
                >
                  <Icon className="h-4 w-4 flex-none" />
                  <span className="min-w-0">
                    <span className="block leading-tight">{style.label}</span>
                    <span className="block text-[11px] font-medium opacity-80">{style.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p className="mt-8 text-center text-sm text-slate-600">
        New to Bechedaw? <Link href="/register" className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800">Create an account <ArrowRight className="h-3.5 w-3.5" /></Link>
      </p>
    </div>
  );
}
