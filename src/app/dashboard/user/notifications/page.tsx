"use client";
import { useMemo, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadNotifications } from "@/lib/api-loaders";
import { formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";

export default function NotificationsPage() {
  const toast = useToast();
  const resource = useApiResource((signal) => loadNotifications({ limit: 50 }, signal), []);
  const items = useMemo(() => resource.data?.items || [], [resource.data]);
  const [busy, setBusy] = useState(false);

  const markAll = async () => {
    setBusy(true);
    try { await apiFetch("/api/v1/notifications/read-all", { method: "PATCH" }); toast.success("All notifications marked as read."); resource.reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Failed to update notifications."); }
    finally { setBusy(false); }
  };

  const markOne = async (id: string) => {
    try { await apiFetch(`/api/v1/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" }); resource.reload(); } catch {}
  };

  return (
    <div>
      <PageHeader eyebrow="Dashboard" title="Notifications" description="Order updates, application status, and marketplace alerts." />
      <div className="mb-4 flex justify-end">
        <button disabled={busy} onClick={() => void markAll()} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><CheckCheck className="h-4 w-4" /> Mark all read</button>
      </div>
      {resource.loading && <LoadingState label="Loading notifications..." />}
      {resource.error && <ErrorState message={resource.error} onRetry={resource.reload} />}
      {!resource.loading && !resource.error && items.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center"><Bell className="mx-auto h-10 w-10 text-slate-300" /><p className="mt-4 text-lg font-semibold text-slate-900">No notifications yet</p></div>
      )}
      <div className="space-y-3">
        {items.map((n) => (
          <button key={n.id} onClick={() => { if (!n.isRead) void markOne(n.id); if (n.href) window.location.href = n.href; }} className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition hover:bg-slate-50 ${n.isRead ? "border-slate-200 bg-white" : "border-emerald-200 bg-emerald-50/40"}`}>
            {!n.isRead && <span className="mt-1.5 h-2.5 w-2.5 flex-none rounded-full bg-emerald-500" />}
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-900">{n.title}</p>
              {n.body && <p className="mt-1 text-sm text-slate-600">{n.body}</p>}
              <p className="mt-2 text-xs text-slate-400">{formatDate(n.createdAt)}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
