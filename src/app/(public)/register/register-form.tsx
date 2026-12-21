"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User, Mail, Lock, Eye, EyeOff, Store, ShoppingBag, ArrowRight, ShieldCheck, AlertTriangle,
} from "lucide-react";
import { GoogleIcon } from "@/components/ui/google-icon";
import {
  dashboardHrefForRole,
  getSession,
  registerDemoAccount,
  saveSession,
  signInWithGoogle,
  type PublicRole,
} from "@/lib/mock-auth";

export function RegisterForm() {
  const router = useRouter();
  const [role, setRole] = useState<PublicRole>("buyer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const session = getSession();
    if (session) router.replace(dashboardHrefForRole(session.role));
  }, [router]);

  const finish = (nextRole: PublicRole, nextEmail: string, nextName: string) => {
    sessionStorage.setItem("bechedaw.demo.recent", JSON.stringify({ role: nextRole, email: nextEmail, name: nextName }));
    router.push(dashboardHrefForRole(nextRole));
    router.refresh();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    if (password.length < 6) return setError("Password must be at least 6 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match.");
    if (!agree) return setError("You must agree to the Terms and Privacy Policy.");

    registerDemoAccount({ email, name, role });
    saveSession({ role, name: name.trim(), email: email.trim().toLowerCase() });
    setDone(true);
    finish(role, email, name);
  };

  const handleGoogle = () => {
    const session = signInWithGoogle(role);
    saveSession(session);
    finish(role, session.email, session.name);
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
        <p className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-4 w-4 flex-none" />
          <span><strong>Demo mode:</strong> registration is stored locally in your browser. Admin accounts cannot be created here.</span>
        </p>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">I want to</p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setRole("buyer")} className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-semibold transition ${role === "buyer" ? "border-emerald-500 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}>
            <ShoppingBag className="h-4 w-4" /> Buy
          </button>
          <button type="button" onClick={() => setRole("seller")} className={`flex items-center justify-center gap-2 rounded-xl border-2 py-3 text-sm font-semibold transition ${role === "seller" ? "border-cyan-500 bg-cyan-50 text-cyan-800" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"}`}>
            <Store className="h-4 w-4" /> Sell
          </button>
        </div>
        <p className="mt-2 flex items-center gap-1 text-xs text-slate-500"><ShieldCheck className="h-3.5 w-3.5" /> Admin registration is disabled.</p>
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

        <button type="submit" disabled={done} className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60">
          {done ? "Creating account..." : "Create account"} {!done && <ArrowRight className="h-4 w-4" />}
        </button>
      </form>

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-xs text-slate-400">or</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <button onClick={handleGoogle} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
        <GoogleIcon /> Continue with Google as {role === "buyer" ? "Buyer" : "Seller"}
      </button>
      <p className="-mt-3 text-center text-[11px] text-slate-400">Demo Google sign-in — uses the selected role. Admin cannot register with Google.</p>

      <p className="text-center text-sm text-slate-600">
        Already have an account? <Link href="/login" className="font-semibold text-emerald-700 hover:text-emerald-800">Sign in</Link>
      </p>
    </div>
  );
}
