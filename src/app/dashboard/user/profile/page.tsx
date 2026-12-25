"use client";
import { useEffect, useState } from "react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadMyProfile } from "@/lib/api-loaders";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";
import { useAuthSession } from "@/lib/use-auth-session";
import { ensureVerifiedSession } from "@/lib/auth";

export default function ProfilePage() {
  const toast = useToast();
  const session = useAuthSession();
  const resource = useApiResource((signal) => loadMyProfile(signal), []);
  const [form, setForm] = useState({ name: "", phone: "", address: "", image: "", businessName: "", businessDescription: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const p = resource.data as any;
    if (p) setForm({
      name: p.name || "", phone: p.phone || "", address: p.address || "", image: p.image || "",
      businessName: p.businessName || "", businessDescription: p.businessDescription || "",
    });
  }, [resource.data]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      await apiFetch("/api/v1/users/me/profile", { method: "PATCH", body: { ...form } });
      await ensureVerifiedSession();
      toast.success("Profile updated.");
      resource.reload();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not update profile."); }
    finally { setBusy(false); }
  };

  if (resource.loading) return <LoadingState label="Loading profile..." />;
  if (resource.error) return <ErrorState message={resource.error} onRetry={resource.reload} />;

  const p = resource.data as any;
  return (
    <div>
      <PageHeader eyebrow="Account" title="Profile & settings" description="Manage your personal information." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-lg font-bold text-emerald-700">{(form.name || session?.name || "U").charAt(0).toUpperCase()}</span>
            <div><p className="font-semibold text-slate-900">{p?.name}</p><p className="text-sm text-slate-500">{p?.email}</p><p className="mt-1 text-xs font-semibold uppercase tracking-wide text-emerald-700">{p?.role} {p?.sellerStatus ? `· seller ${p.sellerStatus}` : ""}</p></div>
          </div>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Email verified</dt><dd className="font-medium text-slate-900">{p?.emailVerified ? "Yes" : "No"}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-slate-500">Role</dt><dd className="font-medium text-slate-900 capitalize">{p?.role}</dd></div>
          </dl>
        </div>
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          {(["name","phone","address","image"] as const).map((field) => (
            <div key={field}>
              <label className="mb-1.5 block text-sm font-medium capitalize text-slate-700">{field === "image" ? "Image URL" : field}</label>
              <input value={form[field]} onChange={(e) => setForm((s) => ({ ...s, [field]: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            </div>
          ))}
          {p?.role === "seller" && (
            <>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Business name</label><input value={form.businessName} onChange={(e) => setForm((s) => ({ ...s, businessName: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
              <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Business description</label><textarea rows={4} value={form.businessDescription} onChange={(e) => setForm((s) => ({ ...s, businessDescription: e.target.value }))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
            </>
          )}
          <button disabled={busy} type="submit" className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">{busy ? "Saving..." : "Save changes"}</button>
        </form>
      </div>
    </div>
  );
}
