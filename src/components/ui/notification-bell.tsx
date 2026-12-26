"use client";
import { useEffect, useRef, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { loadNotifications } from "@/lib/api-loaders";
import { formatDate } from "@/lib/format";
import { useAuthSession } from "@/lib/use-auth-session";

export function NotificationBell() {
  const session = useAuthSession();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Awaited<ReturnType<typeof loadNotifications>>["items"]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const refresh = async () => {
    if (!session) return;
    try {
      const r = await loadNotifications({ limit: 10 });
      setItems(r.items);
      setUnread(r.unreadCount);
    } catch { /* best effort */ }
  };

  useEffect(() => { if (session) void refresh(); const id = window.setInterval(() => { void refresh(); }, 45000); return () => window.clearInterval(id); }, [session?.id]);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [open]);

  if (!session) return null;

  const markAll = async () => {
    try { await apiFetch("/api/v1/notifications/read-all", { method: "PATCH" }); setItems((l) => l.map((n) => ({ ...n, isRead: true }))); setUnread(0); } catch {}
  };

  const resolveHref = (n: { type: string; entityId?: string; href?: string }) => {
    if (n.type === "order" && n.entityId) {
      return session.role === "seller" ? "/dashboard/seller/sales" : `/dashboard/user/orders/${n.entityId}`;
    }
    return n.href;
  };

  const markOne = async (id: string, href?: string) => {
    try { await apiFetch(`/api/v1/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" }); } catch {}
    setItems((l) => l.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnread((c) => Math.max(0, c - (items.find((n) => n.id === id && !n.isRead) ? 1 : 0)));
    setOpen(false);
    if (href) window.location.href = href;
  };

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => { setOpen((v) => !v); void refresh(); }} className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {unread > 0 && <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
            <div><p className="font-semibold text-slate-900">Notifications</p><p className="text-xs text-slate-500">{unread} unread</p></div>
            {unread > 0 && <button onClick={() => void markAll()} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"><CheckCheck className="h-3.5 w-3.5" /> Read all</button>}
          </div>
          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {items.length === 0 && <p className="px-4 py-10 text-center text-sm text-slate-500">You&apos;re all caught up.</p>}
            {items.map((n) => (
              <button key={n.id} onClick={() => void markOne(n.id, resolveHref(n))} className={`block w-full px-4 py-3 text-left hover:bg-slate-50 ${n.isRead ? "bg-white" : "bg-emerald-50/50"}`}>
                <div className="flex items-start gap-2.5">
                  {!n.isRead && <span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-emerald-500" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">{n.title}</p>
                    {n.body && <p className="mt-0.5 text-xs leading-5 text-slate-600">{n.body}</p>}
                    <p className="mt-1 text-[11px] text-slate-400">{formatDate(n.createdAt)}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          <a href="/dashboard/user/notifications" className="block border-t border-slate-200 px-4 py-2.5 text-center text-xs font-semibold text-emerald-700 hover:bg-slate-50">View all notifications</a>
        </div>
      )}
    </div>
  );
}
