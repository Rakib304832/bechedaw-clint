"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Users, ShieldCheck, Store, User, Ban, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadAdminUsers } from "@/lib/api-loaders";
import { formatDate } from "@/lib/format";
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

  const resource = useApiResource(
    (signal) => loadAdminUsers({ page, limit: 10, role: active === "All" ? undefined : active, search: query.trim() || undefined }, signal),
    [page, active, query]
  );

  const data = resource.data;
  const users = useMemo(() => (data?.items || []) as AdminUser[], [data]);
  const total = data?.pagination.total ?? users.length;
  const totalPages = data?.pagination.totalPages ?? 1;

  useEffect(() => { setPage(1); }, [active, query]);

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
          <input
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
