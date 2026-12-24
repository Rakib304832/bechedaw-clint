"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User, Mail, Lock, Eye, EyeOff, Store, ShoppingBag, ArrowRight, ShieldCheck,
} from "lucide-react";
import {
  dashboardHrefForRole,
  getSession,
  register,
} from "@/lib/auth";
import { ApiError } from "@/lib/api";

type Intent = "buy" | "sell";

export function RegisterForm() {
  const router = useRouter();
  const [intent, setIntent] = useState<Intent>("buy");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getSession();
    if (session) router.replace(dashboardHrefForRole(session.role));
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 6 || !/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
      return setError("Password must be at least 6 characters with one uppercase and one lowercase letter.");
    }
    if (password !== confirmPassword) return setError("Passwords do not match.");
    if (!agree) return setError("You must agree to the Terms and Privacy Policy.");

    setBusy(true);
    try {
      const session = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        intent,
        ...(intent === "sell" && businessName.trim()
          ? { businessName: businessName.trim() }
          : {}),
      });
      router.push(dashboardHrefForRole(session.role));
      router.refresh();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Unable to create your account right now. Please try again."
      );
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">I want to</p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setIntent("buy")} className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-semibold transition ${intent === "buy" ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}>
            <ShoppingBag className="h-4 w-4" /> Buy
          </button>
          <button type="button" onClick={() => setIntent("sell")} className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-semibold transition ${intent === "sell" ? "border-cyan-500 bg-cyan-50 text-cyan-800" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}>
            <Store className="h-4 w-4" /> Sell
          </button>
        </div>
        <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5" />
          {intent === "sell"
            ? "Seller accounts require admin approval before you can list items."
            : "Admin registration is disabled."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="name" type="text" required autoComplete="name" value={name} onChange={(e) => { setName(e.target.value); setError(""); }} placeholder="Your full name" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          </div>
        </div>

        {intent === "sell" && (
          <div>
            <label htmlFor="businessName" className="mb-1.5 block text-sm font-medium text-slate-700">Business name (optional)</label>
            <div className="relative">
              <Store className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="businessName" type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Your shop or store name" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="password" type={showPassword ? "text" : "password"} required minLength={6} autoComplete="new-password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} placeholder="6+ characters" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-10 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
              <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div>
            <label htmlFor="confirm" className="mb-1.5 block text-sm font-medium text-slate-700">Confirm password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="confirm" type={showPassword ? "text" : "password"} required minLength={6} autoComplete="new-password" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setError(""); }} placeholder="Repeat password" className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </div>
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-600">
          <input type="checkbox" checked={agree} onChange={(e) => { setAgree(e.target.checked); setError(""); }} className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-emerald-600" />
          <span>I agree to the <Link href="/terms" className="font-medium text-emerald-700 hover:text-emerald-800">Terms of Service</Link> and <Link href="/privacy" className="font-medium text-emerald-700 hover:text-emerald-800">Privacy Policy</Link>.</span>
        </label>

        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60">
          {busy ? "Creating account..." : "Create account"} {!busy && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <p className="text-center text-sm text-slate-600">
        Already have an account? <Link href="/login" className="font-semibold text-emerald-700 hover:text-emerald-800">Sign in</Link>
      </p>
    </div>
  );
}
