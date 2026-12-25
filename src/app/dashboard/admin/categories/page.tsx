"use client";
import { useMemo, useState } from "react";
import { PlusCircle, Trash2, Pencil, FolderTree } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadCategories } from "@/lib/api-loaders";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

export default function AdminCategoriesPage() {
  const toast = useToast();
  const resource = useApiResource(() => loadCategories(), []);
  const items = useMemo(() => resource.data || [], [resource.data]);
  const [form, setForm] = useState({ name: "", slug: "", description: "" });
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true);
    try {
      if (editing) {
        await apiFetch(`/api/v1/categories/${encodeURIComponent(editing)}`, { method: "PATCH", body: form });
        toast.success("Category updated.");
      } else {
        await apiFetch(`/api/v1/categories`, { method: "POST", body: form });
        toast.success("Category created.");
      }
      setForm({ name: "", slug: "", description: "" }); setEditing(null); resource.reload();
    } catch (err) { toast.error(err instanceof Error ? err.message : "Could not save category."); }
    finally { setBusy(false); }
  };

  const startEdit = (c: any) => { setEditing(c.id); setForm({ name: c.name || "", slug: c.slug || "", description: c.description || "" }); };
  const doDelete = async () => {
    if (!deleteId) return; setBusy(true);
    try { await apiFetch(`/api/v1/categories/${encodeURIComponent(deleteId)}`, { method: "DELETE" }); toast.success("Category deleted."); setDeleteId(null); resource.reload(); }
    catch (err) { toast.error(err instanceof Error ? err.message : "Could not delete category."); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader eyebrow="Admin dashboard" title="Categories" description="Create and manage marketplace categories." />
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={save} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">{editing ? "Edit category" : "Create category"}</h2>
          <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Name</label><input value={form.name} onChange={(e)=>setForm(s=>({...s,name:e.target.value}))} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
          <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Slug</label><input value={form.slug} onChange={(e)=>setForm(s=>({...s,slug:e.target.value}))} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
          <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label><textarea rows={3} value={form.description} onChange={(e)=>setForm(s=>({...s,description:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
          <div className="flex gap-2">
            <button disabled={busy} type="submit" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"><PlusCircle className="h-4 w-4" /> {busy?"Saving...":editing?"Update":"Create"}</button>
            {editing && <button type="button" onClick={()=>{setEditing(null); setForm({name:"",slug:"",description:""});}} className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700">Cancel</button>}
          </div>
        </form>
        <div className="lg:col-span-2">
          {resource.loading && <LoadingState label="Loading categories..." />}
          {resource.error && <ErrorState message={resource.error} onRetry={resource.reload} />}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3 font-semibold">Category</th><th className="px-5 py-3 font-semibold">Slug</th><th className="px-5 py-3 text-right font-semibold">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-4"><div className="flex items-center gap-2"><FolderTree className="h-4 w-4 text-slate-400" /><div><p className="font-medium text-slate-900">{c.name}</p>{c.description && <p className="text-xs text-slate-500">{c.description}</p>}</div></div></td>
                    <td className="px-5 py-4 text-slate-600">{c.slug}</td>
                    <td className="px-5 py-4"><div className="flex justify-end gap-2"><button onClick={()=>startEdit(c)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"><Pencil className="h-4 w-4" /></button><button onClick={()=>setDeleteId(c.id)} className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"><Trash2 className="h-4 w-4" /></button></div></td>
                  </tr>
                ))}
                {!resource.loading && items.length === 0 && <tr><td colSpan={3} className="px-5 py-10 text-center text-slate-500">No categories found.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <ConfirmDialog open={!!deleteId} title="Delete category?" description="This may affect listings using this category. Confirm only if intended." confirmLabel="Delete" busy={busy} onCancel={()=>setDeleteId(null)} onConfirm={doDelete} />
    </div>
  );
}
