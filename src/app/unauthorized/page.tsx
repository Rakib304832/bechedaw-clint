import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-4 py-16 text-center">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
        <ShieldAlert className="h-7 w-7" />
      </span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-amber-700">403 · Unauthorized</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">You don&apos;t have access to this page</h1>
      <p className="mt-4 max-w-md text-slate-600">Your account is signed in, but this area requires a different role or an approved seller account.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/" className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800">Go home</Link>
        <Link href="/dashboard" className="rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">Open my dashboard</Link>
      </div>
    </main>
  );
}
