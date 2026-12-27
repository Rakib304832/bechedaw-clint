"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { User, Mail, Lock, Eye, EyeOff, Store, ShoppingBag, ArrowRight, ShieldCheck, ImagePlus } from "lucide-react";
import { dashboardHrefForRole, getSession, register } from "@/lib/auth";
import { ApiError } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import { GoogleSignInButton } from "@/components/ui/google-sign-in-button";

type Intent = "buy" | "sell";

function validatePassword(password: string): string | null {
  if (password.length < 6) return "Password must be at least 6 characters.";
  if (!/[A-Z]/.test(password)) return "Password must include at least one uppercase letter.";
  if (!/[a-z]/.test(password)) return "Password must include at least one lowercase letter.";
  return null;
}

export function RegisterForm() {
  const router = useRouter();
  const toast = useToast();
  const [intent, setIntent] = useState<Intent>("buy");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [profilePreview, setProfilePreview] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const session = getSession();
    if (session) router.replace(dashboardHrefForRole(session.role));
  }, [router]);

  const onImageChange = (file: File | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const value = typeof reader.result === "string" ? reader.result : "";
      setProfilePreview(value);
      setProfileImage(value);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Please enter your name.");
    if (!email.trim()) return setError("Please enter your email.");
    const passwordError = validatePassword(password);
    if (passwordError) return setError(passwordError);
    if (password !== confirmPassword) return setError("Passwords do not match.");
    if (intent === "sell" && !businessName.trim()) return setError("Please enter your business or seller name.");
    if (!agree) return setError("Please accept the terms to continue.");

    setBusy(true);
    try {
      const session = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        intent,
        businessName: businessName.trim() || undefined,
      });
      toast.success("Account created successfully.");
      if (profileImage) {
        // Best-effort: profile image is previewed locally; backend profile upload API may differ.
        try { localStorage.setItem(`bechedaw.profileImage.${session.email}`, profileImage); } catch { /* ignore */ }
      }
      router.push(dashboardHrefForRole(session.role));
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError(err instanceof Error ? err.message : "Unable to create account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div className="mb-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setIntent("buy")}
          className={`rounded-2xl border p-4 text-left transition ${intent === "buy" ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100" : "border-slate-200 bg-white hover:bg-slate-50"}`}
        >
          <ShoppingBag className={`h-5 w-5 ${intent === "buy" ? "text-emerald-600" : "text-slate-400"}`} />
          <p className={`mt-3 text-sm font-semibold ${intent === "buy" ? "text-emerald-900" : "text-slate-800"}`}>I want to Buy</p>
          <p className="mt-1 text-xs text-slate-500">Browse and purchase pre-owned goods.</p>
        </button>
        <button
          type="button"
          onClick={() => setIntent("sell")}
          className={`rounded-2xl border p-4 text-left transition ${intent === "sell" ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-100" : "border-slate-200 bg-white hover:bg-slate-50"}`}
        >
          <Store className={`h-5 w-5 ${intent === "sell" ? "text-emerald-600" : "text-slate-400"}`} />
          <p className={`mt-3 text-sm font-semibold ${intent === "sell" ? "text-emerald-900" : "text-slate-800"}`}>I want to Sell</p>
          <p className="mt-1 text-xs text-slate-500">Apply as a verified seller (admin approval).</p>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="register-name" className="mb-1.5 block text-sm font-medium text-slate-700">Full name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="register-name" name="name" autoComplete="name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          </div>
        </div>

        <div>
          <label htmlFor="register-email" className="mb-1.5 block text-sm font-medium text-slate-700">Email address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="register-email" name="email" autoComplete="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          </div>
        </div>

        <div>
          <label htmlFor="register-image" className="mb-1.5 block text-sm font-medium text-slate-700">Profile image <span className="font-normal text-slate-400">(optional)</span></label>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              {profilePreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={profilePreview} alt="Profile preview" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-5 w-5 text-slate-400" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <input id="register-image" name="image" type="file" accept="image/*" onChange={(e) => onImageChange(e.target.files?.[0] || null)} className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-full file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800" />
              <p className="mt-1 text-xs text-slate-500">PNG/JPG preview shown before submit.</p>
            </div>
          </div>
        </div>

        {intent === "sell" && (
          <div>
            <label htmlFor="register-business-name" className="mb-1.5 block text-sm font-medium text-slate-700">Business / seller name</label>
            <div className="relative">
              <Store className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input id="register-business-name" name="businessName" autoComplete="organization" type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Rafi's Tech" className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">Seller accounts are reviewed by an admin before listings go live.</p>
          </div>
        )}

        <div>
          <label htmlFor="register-password" className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="register-password" name="password" autoComplete="new-password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 chars, upper & lower case" className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-11 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700" aria-label="Show password">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">Must include at least 6 characters, one uppercase letter, and one lowercase letter.</p>
        </div>

        <div>
          <label htmlFor="register-confirm-password" className="mb-1.5 block text-sm font-medium text-slate-700">Confirm password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="register-confirm-password" name="confirmPassword" autoComplete="new-password" type={showConfirm ? "text" : "password"} required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter your password" className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-11 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            <button type="button" onClick={() => setShowConfirm((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700" aria-label="Show confirm password">
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-3 text-sm text-slate-600">
          <input id="register-agree" name="agree" type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500" />
          <span>
            I agree to the <Link href="/terms" className="font-medium text-emerald-700 hover:text-emerald-800">Terms</Link> and <Link href="/privacy" className="font-medium text-emerald-700 hover:text-emerald-800">Privacy Policy</Link>.
          </span>
        </label>

        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-60">
          <ShieldCheck className="h-4 w-4" /> {busy ? "Creating account..." : "Create account"}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-slate-200" />
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">or</span>
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <GoogleSignInButton disabled={busy} onError={setError} />
      {error && <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700" role="alert">{error}</p>}

      <p className="mt-8 text-center text-sm text-slate-600">
        Already have an account? <Link href="/login" className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-800">Sign in <ArrowRight className="h-3.5 w-3.5" /></Link>
      </p>
    </div>
  );
}
