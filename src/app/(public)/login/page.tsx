import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your Bechedaw.com account.",
};

export default function LoginPage() {
  return (
    <div className="bg-slate-50 px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 font-bold text-slate-900">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="text-xl tracking-tight">Beche<span className="text-emerald-600">daw</span></span>
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Welcome back</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Sign in to Bechedaw</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Access your buyer, seller, or admin dashboard with your account credentials.
          </p>

          <div className="mt-8">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
