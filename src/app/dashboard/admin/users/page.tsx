"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Users, ShieldCheck, Store, User, Ban, CheckCircle2, ChevronLeft, ChevronRight, Eye, X, Package, ShoppingBag } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadAdminUsers } from "@/lib/api-loaders";
import { formatBDT, formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import type { AdminUser, Role } from "@/lib/types";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";

const tabs: { label: string; value: Role | "All" }[] = [
  { label: "All", value: "All" },
  { label: "Buyers", value: "user" },
  { label: "Sellers", value: "seller" },
  { label: "Admins", value: "admin" },
];

const roleMeta: Record<Role, { label: string; cls: string; icon: typeof User }> = {
  user: { label: "Buyer", cls: "bg-emerald-50 text-emerald-700", icon: User },
  seller: { label: "Seller", cls: "bg-cyan-50 text-cyan-700", icon: Store },
  admin: { label: "Admin", cls: "bg-amber-50 text-amber-700", icon: ShieldCheck },
};

export default function AdminUsersPage() {
  const toast = useToast();
  const [active, setActive] = useState<Role | "All">("All");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState("");
  const [actionError, setActionError] = useState("");
  const [confirmUser, setConfirmUser] = useState<AdminUser | null>(null);
  const [detailUser, setDetailUser] = useState<AdminUser | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const resource = useApiResource(
    (signal) => loadAdminUsers({ page, limit: 10, role: active === "All" ? undefined : active, search: query.trim() || undefined }, signal),
    [page, active, query]
  );

  const data = resource.data;
  const users = useMemo(() => (data?.items || []) as AdminUser[], [data]);
  const total = data?.pagination.total ?? users.length;
  const totalPages = data?.pagination.totalPages ?? 1;

  useEffect(() => { setPage(1); }, [active, query]);

  const openDetail = async (u: AdminUser) => {
    setDetailUser(u);
    setDetail(null);
    setDetailError("");
    setDetailLoading(true);
    try {
      const data = await apiFetch<any>(`/api/v1/users/${encodeURIComponent(u.id)}`);
      setDetail(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to load user details.";
      setDetailError(msg);
      toast.error(msg);
    } finally {
      setDetailLoading(false);
    }
  };

  const doPromote = async (u: AdminUser) => {
    setBusyId(u.id);
    setActionError("");
    try {
      await apiFetch(`/api/v1/users/${encodeURIComponent(u.id)}/promote-seller`, { method: "PATCH" });
      toast.success(`${u.name} is now an approved seller.`);
      setDetailUser(null);
      resource.reload();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to promote user.";
      setActionError(msg);
      toast.error(msg);
    } finally {
      setBusyId("");
    }
  };

  const doToggleStatus = async () => {
    if (!confirmUser) return;
    const user = confirmUser;
    setBusyId(user.id);
    setActionError("");
    try {
      await apiFetch(`/api/v1/users/${encodeURIComponent(user.id)}/ban`, {
        method: "PATCH",
        body: { isBanned: user.status === "active" },
      });
      toast.success(user.status === "active" ? "User suspended." : "User activated.");
      setConfirmUser(null);
      if (detailUser?.id === user.id) setDetailUser(null);
      resource.reload();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to update user status.";
      setActionError(msg);
      toast.error(msg);
    } finally {
      setBusyId("");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="User management"
        description="View accounts, roles, and activity across the platform."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Users on page</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{users.length}</p>
          <p className="mt-2 text-xs text-slate-500">From the Bechedaw API</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Active (page)</p>
          <p className="mt-2 text-2xl font-bold text-emerald-700">{users.filter((u) => u.status === "active").length}</p>
          <p className="mt-2 text-xs text-slate-500">In good standing</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total matching</p>
          <p className="mt-2 text-2xl font-bold text-cyan-700">{total}</p>
          <p className="mt-2 text-xs text-slate-500">Across current filter</p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="inline-flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.value}
              onClick={() => setActive(t.value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                active === t.value
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input id="field-query" name="query" aria-label="query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search users..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
      </div>

      {actionError && <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{actionError}</p>}
      {resource.loading && <div className="mt-6"><LoadingState label="Loading users..." /></div>}
      {resource.error && <div className="mt-6"><ErrorState message={resource.error} onRetry={resource.reload} /></div>}

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {!resource.loading && !resource.error && users.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">User</th>
                  <th className="px-5 py-3 font-semibold">Role</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Orders</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const meta = roleMeta[u.role] || roleMeta.user;
                  const Icon = meta.icon;
                  const isBusy = busyId === u.id;
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">
                            {u.name.charAt(0)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">{u.name}</p>
                            <p className="truncate text-xs text-slate-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.cls}`}>
                          <Icon className="h-3.5 w-3.5" /> {meta.label}
                        </span>
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={u.status} /></td>
                      <td className="px-5 py-4 text-slate-600">{u.orders}</td>
                      <td className="px-5 py-4 text-slate-600">{formatDate(u.joinedAt)}</td>
                      <td className="px-5 py-4 text-right">
                        {u.role === "admin" ? (
                          <span className="text-xs text-slate-400">Protected</span>
                        ) : (
                          <div className="inline-flex items-center justify-end gap-2">
                            <button
                              onClick={() => void openDetail(u)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <Eye className="h-3.5 w-3.5" /> Details
                            </button>
                            <button
                              disabled={isBusy}
                              onClick={() => setConfirmUser(u)}
                              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold disabled:opacity-50 ${
                                u.status === "active"
                                  ? "border-rose-200 text-rose-600 hover:bg-rose-50"
                                  : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                              }`}
                            >
                              {u.status === "active" ? <Ban className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                              {isBusy ? "Saving..." : u.status === "active" ? "Suspend" : "Activate"}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : !resource.loading && !resource.error ? (
          <div className="px-6 py-16 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-4 text-lg font-semibold text-slate-900">No users found</p>
            <p className="mt-2 text-sm text-slate-600">Try a different role filter or search term.</p>
          </div>
        ) : null}

        {!resource.loading && !resource.error && totalPages > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
            <p className="text-sm text-slate-500">Page {page} of {totalPages}</p>
            <div className="flex items-center gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"><ChevronLeft className="h-4 w-4" /> Prev</button>
              <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Next <ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}
      </div>

      {detailUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => setDetailUser(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">{detailUser.name}</h3>
                <p className="text-sm text-slate-500">{detailUser.email}</p>
              </div>
              <button onClick={() => setDetailUser(null)} aria-label="Close" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X className="h-5 w-5" /></button>
            </div>
            {detailLoading && <div className="mt-5"><LoadingState label="Loading user details..." /></div>}
            {detailError && <p className="mt-5 rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-700">{detailError}</p>}
            {detail && (
              <div className="mt-5 space-y-5">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Listings</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">{detail.stats?.listings ?? 0}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Sales received</p>
                    <p className="mt-1 text-xl font-bold text-slate-900">{detail.stats?.ordersReceived ?? 0}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Revenue</p>
                    <p className="mt-1 text-xl font-bold text-emerald-700">{formatBDT(detail.stats?.revenue ?? 0)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-slate-600">
                  <span className="rounded-full bg-slate-100 px-3 py-1">Role: {detailUser.role}</span>
                  <span className="rounded-full bg-slate-100 px-3 py-1">Joined: {formatDate(detailUser.joinedAt)}</span>
                  {detail.phone && <span className="rounded-full bg-slate-100 px-3 py-1">Phone: {detail.phone}</span>}
                  {detail.businessName && <span className="rounded-full bg-slate-100 px-3 py-1">Business: {detail.businessName}</span>}
                </div>
                {detailUser.role !== "admin" && detailUser.role !== "seller" && detailUser.status === "active" && (
                  <button
                    disabled={busyId === detailUser.id}
                    onClick={() => void doPromote(detailUser)}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Store className="h-4 w-4" /> {busyId === detailUser.id ? "Promoting..." : "Promote to seller"}
                  </button>
                )}
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><ShoppingBag className="h-4 w-4" /> Orders placed</h4>
                  {(detail.recentOrders || []).length === 0 ? <p className="mt-2 text-sm text-slate-500">No orders yet.</p> : (
                    <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {detail.recentOrders.map((o: any) => (
                        <li key={o._id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                          <span className="truncate">{o.listingId?.title || "Order"} · {o.status}</span>
                          <span className="font-semibold">{formatBDT(o.amount ?? 0)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div>
                  <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-900"><Package className="h-4 w-4" /> Recent sales</h4>
                  {(detail.recentSales || []).length === 0 ? <p className="mt-2 text-sm text-slate-500">No sales yet.</p> : (
                    <ul className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-200">
                      {detail.recentSales.map((o: any) => (
                        <li key={o._id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                          <span className="truncate">{o.listingId?.title || "Sale"} · {o.buyerId?.name || "Buyer"} · {o.status}</span>
                          <span className="font-semibold">{formatBDT(o.amount ?? 0)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmUser}
        title={confirmUser?.status === "active" ? "Suspend this user?" : "Activate this user?"}
        description={confirmUser ? `${confirmUser.name} (${confirmUser.email}) will be ${confirmUser.status === "active" ? "suspended and blocked from active access" : "reactivated"}.` : undefined}
        confirmLabel={confirmUser?.status === "active" ? "Suspend user" : "Activate user"}
        danger={confirmUser?.status === "active"}
        busy={!!busyId}
        onCancel={() => !busyId && setConfirmUser(null)}
        onConfirm={doToggleStatus}
      />
    </div>
  );
}
