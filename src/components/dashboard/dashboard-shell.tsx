"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ShoppingBag, LayoutDashboard, Package, Star, Store, PlusCircle,
  Users, ClipboardCheck, BadgeCheck, BarChart3, Menu, X, LogOut,
  ChevronRight, Home, Shield, UserCircle, Heart, Bell, User, ReceiptText, CreditCard, FolderTree, ShoppingCart, Settings, ChevronDown,
} from "lucide-react";
import { clearSession, dashboardHrefForRole, type AppRole } from "@/lib/auth";
import { useAuthSession } from "@/lib/use-auth-session";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };
type NavGroup = { title: string; role: AppRole; items: NavItem[] };

const groups: NavGroup[] = [
  {
    title: "Buyer",
    role: "buyer",
    items: [
      { href: "/dashboard/user", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
      { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
      { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
      { href: "/dashboard/user/notifications", label: "Notifications", icon: Bell },
      { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
      { href: "/dashboard/user/profile", label: "Profile & Settings", icon: User },
    ],
  },
  {
    title: "Seller",
    role: "seller",
    items: [
      { href: "/dashboard/seller", label: "Overview", icon: BarChart3 },
      { href: "/dashboard/seller/listings", label: "My Listings", icon: Store },
      { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
      { href: "/dashboard/seller/sales", label: "Sales / Orders", icon: ReceiptText },
      { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingCart },
      { href: "/dashboard/seller/profile", label: "Seller Profile", icon: User },
    ],
  },
  {
    title: "Admin",
    role: "admin",
    items: [
      { href: "/dashboard/admin", label: "Overview", icon: Shield },
      { href: "/dashboard/admin/users", label: "Users", icon: Users },
      { href: "/dashboard/admin/sellers", label: "Sellers", icon: BadgeCheck },
      { href: "/dashboard/admin/listings", label: "Listings", icon: ClipboardCheck },
      { href: "/dashboard/admin/categories", label: "Categories", icon: FolderTree },
      { href: "/dashboard/admin/orders", label: "Orders", icon: Package },
      { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
      { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
    ],
  },
];

const roleMeta = {
  buyer: { label: "Buyer Dashboard", color: "bg-emerald-100 text-emerald-700", icon: UserCircle },
  seller: { label: "Seller Dashboard", color: "bg-cyan-100 text-cyan-700", icon: Store },
  admin: { label: "Admin Dashboard", color: "bg-amber-100 text-amber-700", icon: Shield },
};

function isActive(pathname: string, href: string) {
  if (pathname === href) return true;
  if (href === "/dashboard/admin" || href === "/dashboard/seller" || href === "/dashboard/user") return false;
  return pathname.startsWith(href + "/");
}

function DashboardNav({
  pathname,
  role,
  onNavigate,
  onLogout,
}: {
  pathname: string;
  role: AppRole;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const visibleGroups = groups.filter((g) => g.role === role);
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
        {visibleGroups.map((g) => (
          <div key={g.role} className="mb-5">
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {g.title}
            </p>
            <div className="space-y-1">
              {g.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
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
        <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-rose-600 hover:bg-rose-50">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const session = useAuthSession();
  const role: AppRole = session?.role ?? "buyer";
  const name = session?.name || session?.email.split("@")[0] || "User";
  const email = session?.email || "";

  const handleLogout = () => {
    clearSession();
    setProfileOpen(false);
    router.push("/login");
  };

  const meta = roleMeta[role];
  const RoleIcon = meta.icon;
  const pageTitle = useMemo(() => {
    const allItems = groups.flatMap((g) => g.items);
    const match = allItems
      .filter((item) => isActive(pathname, item.href) || pathname === item.href)
      .sort((a, b) => b.href.length - a.href.length)[0];
    return match?.label || "Dashboard";
  }, [pathname]);

  const profileHref = role === "admin" ? "/dashboard/admin" : dashboardHrefForRole(role) === "/dashboard/seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile";

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-slate-200 bg-white lg:block">
        <DashboardNav pathname={pathname} role={role} onLogout={handleLogout} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-80 max-w-[85vw] bg-white shadow-2xl">
            <button onClick={() => setMobileOpen(false)} className="absolute right-3 top-4 rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
            <DashboardNav pathname={pathname} role={role} onNavigate={() => setMobileOpen(false)} onLogout={handleLogout} />
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button onClick={() => setMobileOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900 sm:text-base">{pageTitle}</p>
                <div className="mt-0.5 flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${meta.color}`}>
                    <RoleIcon className="h-3 w-3" /> {meta.label}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/listings" className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 md:inline">Browse marketplace</Link>

              <div className="relative">
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1.5 pr-3 hover:bg-slate-50"
                  aria-haspopup="menu"
                  aria-expanded={profileOpen}
                >
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                    {(name || "U").charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden max-w-[10rem] truncate text-sm font-medium text-slate-700 sm:block">{name}</span>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 z-20 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                      <div className="border-b border-slate-100 px-3 py-3">
                        <p className="truncate text-sm font-semibold text-slate-900">{name}</p>
                        <p className="truncate text-xs text-slate-500">{email}</p>
                      </div>
                      <Link href={profileHref} onClick={() => setProfileOpen(false)} className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
                        <Settings className="h-4 w-4 text-slate-400" /> Profile / Settings
                      </Link>
                      <Link href={dashboardHrefForRole(role)} onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50">
                        <LayoutDashboard className="h-4 w-4 text-slate-400" /> Dashboard home
                      </Link>
                      <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50">
                        <LogOut className="h-4 w-4" /> Logout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
