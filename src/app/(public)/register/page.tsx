import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Join Bechedaw.com to buy or sell pre-owned goods.",
};

export default function RegisterPage() {
  return (
    <div className="bg-slate-50 px-4 py-12">
      <div className="mx-auto w-full max-w-lg">
        <Link href="/" className="mb-8 inline-flex items-center gap-2 font-bold text-slate-900">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="text-xl tracking-tight">Beche<span className="text-emerald-600">daw</span></span>
        </Link>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Create account</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Join Bechedaw</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Register as a buyer to shop safely, or as a seller to apply for a verified seller account.
          </p>

          <div className="mt-8">
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  );
}
