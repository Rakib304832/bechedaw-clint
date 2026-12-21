"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ShoppingBag, LayoutDashboard, Package, Star, Store, PlusCircle,
  Users, ClipboardCheck, BadgeCheck, BarChart3, Menu, X, LogOut,
  ChevronRight, Home, Shield, UserCircle,
} from "lucide-react";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };
type NavGroup = { title: string; role: "user" | "seller" | "admin"; items: NavItem[] };

const groups: NavGroup[] = [
  {
    title: "Buyer",
    role: "user",
    items: [
      { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
      { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
    ],
  },
  {
    title: "Seller",
    role: "seller",
    items: [
      { href: "/dashboard/seller", label: "Overview", icon: BarChart3 },
      { href: "/dashboard/seller/listings", label: "My Listings", icon: Store },
      { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
    ],
  },
  {
    title: "Admin",
    role: "admin",
    items: [
      { href: "/dashboard/admin", label: "Overview", icon: Shield },
      { href: "/dashboard/admin/users", label: "Users", icon: Users },
      { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: BadgeCheck },
      { href: "/dashboard/admin/listings", label: "Listings Moderation", icon: ClipboardCheck },
    ],
  },
];

function roleFromPath(pathname: string): "user" | "seller" | "admin" {
  if (pathname.startsWith("/dashboard/seller")) return "seller";
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  return "user";
}

const roleMeta = {
  user: { label: "Buyer Dashboard", color: "bg-emerald-100 text-emerald-700", icon: UserCircle },
  seller: { label: "Seller Dashboard", color: "bg-cyan-100 text-cyan-700", icon: Store },
  admin: { label: "Admin Dashboard", color: "bg-amber-100 text-amber-700", icon: Shield },
};

function DashboardNav({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-5">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900" onClick={onNavigate}>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">
            Beche<span className="text-emerald-600">daw</span>
          </span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((g) => (
          <div key={g.role} className="mb-5">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {g.title}
            </p>
            <div className="space-y-1">
              {g.items.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? "text-emerald-600" : "text-slate-400"}`} />
                    <span className="flex-1">{item.label}</span>
                    {active && <ChevronRight className="h-3.5 w-3.5 text-emerald-500" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <Link href="/" onClick={onNavigate} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100">
          <Home className="h-4 w-4 text-slate-400" /> Back to site
        </Link>
        <Link href="/login" onClick={onNavigate} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50">
          <LogOut className="h-4 w-4" /> Log out
        </Link>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const activeRole = roleFromPath(pathname);
  const meta = roleMeta[activeRole];
  const RoleIcon = meta.icon;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-slate-200 bg-white lg:block">
        <DashboardNav pathname={pathname} />
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-80 max-w-[85vw] bg-white shadow-2xl">
            <button onClick={() => setMobileOpen(false)} className="absolute right-3 top-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            <DashboardNav pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${meta.color}`}>
                  <RoleIcon className="h-3.5 w-3.5" /> {meta.label}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/listings" className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline">Browse marketplace</Link>
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1.5 pr-3">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-xs font-bold">R</span>
                <span className="text-sm font-medium text-slate-700">Rakib</span>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
