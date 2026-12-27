"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, X, ShoppingBag, Search, ChevronDown, LayoutDashboard, LogOut, User, Store, Package, Bell } from "lucide-react";
import { clearSession, dashboardHrefForRole } from "@/lib/auth";
import { useAuthSession, useSessionVerification } from "@/lib/use-auth-session";
import { NotificationBell } from "@/components/ui/notification-bell";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const session = useAuthSession();
  useSessionVerification();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/listings?search=${encodeURIComponent(q)}` : "/listings");
    setOpen(false);
  };

  const logout = () => {
    clearSession();
    setProfileOpen(false);
    router.push("/");
  };

  const dashboardHref = session ? dashboardHrefForRole(session.role) : "/login";
  const displayName = session?.name || session?.email.split("@")[0] || "Account";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white">
            <ShoppingBag className="h-5 w-5" />
          </span>
          <span className="text-lg tracking-tight">
            Beche<span className="text-emerald-600">daw</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <form onSubmit={submitSearch} className="relative hidden xl:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="nav-search-desktop"
              name="q"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-52 rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
            />
          </form>
          <Link
            href="/listings"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Search listings"
          >
            <Search className="h-5 w-5" />
          </Link>
          <NotificationBell />

          {!session ? (
            <>
              <Link href="/login" className="rounded-full px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Login</Link>
              <Link
                href="/register"
                className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Register
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1.5 pr-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <User className="h-4 w-4" />
                </span>
                <span>{displayName}</span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg">
                  <Link href={dashboardHref} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setProfileOpen(false)}>
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <Link href={session.role === "admin" ? "/dashboard/admin" : session.role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile"} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setProfileOpen(false)}>
                    <User className="h-4 w-4" /> Profile
                  </Link>
                  {session.role !== "admin" && (
                    <Link href="/dashboard/user/orders" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setProfileOpen(false)}>
                      <Package className="h-4 w-4" /> My Orders
                    </Link>
                  )}
                  {session.role === "seller" && (
                    <Link href="/dashboard/seller/listings" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setProfileOpen(false)}>
                      <Store className="h-4 w-4" /> My Listings
                    </Link>
                  )}
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                {l.label}
              </Link>
            ))}
            <form onSubmit={submitSearch} className="relative mt-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="nav-search-mobile"
                name="q"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
            </form>
            {session && (
              <Link href={dashboardHref} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50">
                Dashboard ({displayName})
              </Link>
            )}
            <div className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
              {!session ? (
                <>
                  <Link href="/login" onClick={() => setOpen(false)} className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-center text-sm font-semibold text-slate-700">Login</Link>
                  <Link href="/register" onClick={() => setOpen(false)} className="flex-1 rounded-full bg-slate-900 px-4 py-2 text-center text-sm font-semibold text-white">Register</Link>
                </>
              ) : (
                <button onClick={logout} className="flex-1 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600">Logout</button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

