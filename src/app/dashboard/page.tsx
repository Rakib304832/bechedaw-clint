import Link from "next/link";
import { User, Store, Shield, ArrowRight } from "lucide-react";

const roles = [
  { href: "/dashboard/user", title: "Buyer Dashboard", desc: "Track orders, reviews, and your activity.", icon: User, color: "bg-emerald-100 text-emerald-700" },
  { href: "/dashboard/seller", title: "Seller Dashboard", desc: "Manage listings, sales, and revenue.", icon: Store, color: "bg-cyan-100 text-cyan-700" },
  { href: "/dashboard/admin", title: "Admin Dashboard", desc: "Moderate users, sellers, and listings.", icon: Shield, color: "bg-amber-100 text-amber-700" },
];

export default function DashboardIndexPage() {
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">Dashboard</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Choose a dashboard</h1>
      <p className="mt-2 text-slate-600">Select a role view. (Demo: role-based access will be enforced by the backend.)</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {roles.map((r) => {
          const Icon = r.icon;
          return (
            <Link key={r.href} href={r.href} className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${r.color}`}>
                <Icon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 text-lg font-semibold text-slate-900">{r.title}</h2>
              <p className="mt-2 text-sm text-slate-600">{r.desc}</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
