"use client";
import { useEffect, useState } from "react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadMyProfile } from "@/lib/api-loaders";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";
import { ensureVerifiedSession } from "@/lib/auth";

export default function SellerProfilePage() {
  const toast = useToast();
  const resource = useApiResource((signal) => loadMyProfile(signal), []);
  // Contract: profile uses shippingAddress and avatar (https URL). Keep legacy read fallbacks.
  const [form, setForm] = useState({ name: "", phone: "", shippingAddress: "", avatar: "", businessName: "", businessDescription: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const p = resource.data as Record<string, unknown> | null;
    if (p) setForm({
      name: String(p.name || ""),
      phone: String(p.phone || ""),
      shippingAddress: String(p.shippingAddress || p.address || ""),
      avatar: String(p.avatar || p.image || ""),
      businessName: String(p.businessName || ""),
      businessDescription: String(p.businessDescription || ""),
    });
  }, [resource.data]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      const body: Record<string, string> = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        shippingAddress: form.shippingAddress.trim(),
        businessName: form.businessName.trim(),
        businessDescription: form.businessDescription.trim(),
      };
      const avatar = form.avatar.trim();
      if (avatar) body.avatar = avatar; // omit when empty per contract
      await apiFetch("/api/v1/users/me/profile", { method: "PATCH", body });
      await ensureVerifiedSession();
      toast.success("Seller profile updated.");
      resource.reload();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not update profile."); }
    finally { setBusy(false); }
  };

  if (resource.loading) return <LoadingState label="Loading profile..." />;
  if (resource.error) return <ErrorState message={resource.error} onRetry={resource.reload} />;
  const p = resource.data as Record<string, unknown> | null;

  return (
    <div>
      <PageHeader eyebrow="Seller dashboard" title="Seller profile" description="Manage your public seller information and contact details." />
      <form onSubmit={save} className="max-w-3xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Name</label><input id="field-name" name="name" aria-label="name" value={form.name} onChange={(e)=>setForm(s=>({...s,name:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
          <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Phone</label><input id="field-phone" name="phone" aria-label="phone" value={form.phone} onChange={(e)=>setForm(s=>({...s,phone:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
        </div>
        <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Business name</label><input id="field-businessname" name="businessname" aria-label="businessname" value={form.businessName} onChange={(e)=>setForm(s=>({...s,businessName:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
        <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Business description</label><textarea id="field-businessdescription" name="businessdescription" aria-label="businessdescription" rows={4} value={form.businessDescription} onChange={(e)=>setForm(s=>({...s,businessDescription:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
        <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Shipping address</label><textarea id="field-shippingaddress" name="shippingaddress" aria-label="shippingaddress" rows={3} value={form.shippingAddress} onChange={(e)=>setForm(s=>({...s,shippingAddress:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
        <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Avatar URL (https)</label><input id="field-avatar" name="avatar" aria-label="avatar" value={form.avatar} onChange={(e)=>setForm(s=>({...s,avatar:e.target.value}))} placeholder="https://..." className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
        <p className="text-xs text-slate-500">Email: {String(p?.email || "")} · Role: {String(p?.role || "")} · Seller status: {String(p?.sellerStatus || "n/a")}</p>
        <button disabled={busy} type="submit" className="rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">{busy ? "Saving..." : "Save seller profile"}</button>
      </form>
    </div>
  );
}
