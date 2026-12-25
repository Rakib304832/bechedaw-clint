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
    <div className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-6xl items-center justify-center px-4 py-10 sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-2">
        <div className="hidden flex-col justify-between bg-slate-950 p-10 text-white lg:flex">
          <div>
            <Link href="/" className="inline-flex items-center gap-2 font-bold text-white">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <span className="text-xl tracking-tight">Beche<span className="text-emerald-400">daw</span></span>
            </Link>
            <p className="mt-10 text-sm font-semibold uppercase tracking-[0.2em] text-emerald-300">Join the marketplace</p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight">Create a trusted Bechedaw account.</h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-300">Register as a buyer to shop safely, or as a seller to submit your profile for admin approval before listing items.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
            <p className="font-semibold text-white">Role-based access</p>
            <p className="mt-1 text-slate-300">Buyer, seller, and admin access are handled by secure backend-verified roles.</p>
          </div>
        </div>

        <div className="px-6 py-8 sm:px-10 sm:py-10">
          <div className="mx-auto w-full max-w-md">
            <div className="mb-8">
              <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Create account</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Get started</h2>
              <p className="mt-2 text-sm text-slate-600">Choose buyer or seller and fill in your details.</p>
            </div>
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  );
}
