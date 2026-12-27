"use client";
import { useMemo, useState } from "react";
import { PlusCircle, Trash2, Pencil, FolderTree, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader } from "@/components/dashboard/ui";
import { apiFetch } from "@/lib/api";
import { loadCategories } from "@/lib/api-loaders";
import { useApiResource } from "@/lib/use-api-resource";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { Category } from "@/lib/types";

const PAGE_SIZE = 8;

export default function AdminCategoriesPage() {
  const toast = useToast();
  const resource = useApiResource(() => loadCategories(), []);
  const items = useMemo(() => resource.data || [], [resource.data]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [form, setForm] = useState({ name: "", description: "", image: "", isActive: true });
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((c) => !q || c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q));
  }, [items, query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setActionError("");
    try {
      const body = { ...form, image: form.image.trim() || undefined };
      if (editing) {
        await apiFetch(`/api/v1/categories/${encodeURIComponent(editing)}`, { method: "PATCH", body });
        toast.success("Category updated.");
      } else {
        await apiFetch(`/api/v1/categories`, { method: "POST", body });
        toast.success("Category created.");
      }
      setForm({ name: "", description: "", image: "", isActive: true }); setEditing(null); resource.reload();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not save category.";
      setActionError(msg); toast.error(msg);
    }
    finally { setBusy(false); }
  };

  const startEdit = (c: Category) => {
    setEditing(c.id);
    setActionError("");
    setForm({ name: c.name || "", description: c.description || "", image: c.image.startsWith("http") ? c.image : "", isActive: c.isActive });
  };
  const doDelete = async () => {
    if (!deleteId) return; setBusy(true); setActionError("");
    try { await apiFetch(`/api/v1/categories/${encodeURIComponent(deleteId)}`, { method: "DELETE" }); toast.success("Category deleted."); setDeleteId(null); resource.reload(); }
    catch (err) {
      const msg = err instanceof Error ? err.message : "Could not delete category.";
      setActionError(msg); toast.error(msg); setDeleteId(null);
    }
    finally { setBusy(false); }
  };

  return (
    <div>
      <PageHeader eyebrow="Admin dashboard" title="Categories" description="Create and manage marketplace categories." />
      <div className="grid gap-6 lg:grid-cols-3">
        <form onSubmit={save} className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="font-semibold text-slate-900">{editing ? "Edit category" : "Create category"}</h2>
          <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Name</label><input id="field-name" name="name" aria-label="name" value={form.name} onChange={(e)=>setForm(s=>({...s,name:e.target.value}))} required className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
          <div><label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label><textarea id="field-description" name="description" aria-label="description" rows={3} value={form.description} onChange={(e)=>setForm(s=>({...s,description:e.target.value}))} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" /></div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Image URL (optional)</label>
            <input id="field-image" name="image" aria-label="image" value={form.image} onChange={(e)=>setForm(s=>({...s,image:e.target.value}))} placeholder="https://..." className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
            {form.image.trim() && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={form.image.trim()} alt="Category preview" className="mt-2 h-16 w-24 rounded-lg object-cover" />
            )}
          </div>
          <label className="flex items-center gap-2.5 text-sm font-medium text-slate-700">
            <input id="field-field" name="field" aria-label="field" type="checkbox" checked={form.isActive} onChange={(e)=>setForm(s=>({...s,isActive:e.target.checked}))} className="h-4 w-4 accent-emerald-600" />
            Active (visible to buyers)
          </label>
          {actionError && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{actionError}</p>}
          <div className="flex flex-wrap gap-2">
            <button disabled={busy} type="submit" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"><PlusCircle className="h-4 w-4" /> {busy?"Saving...":editing?"Update":"Create"}</button>
            {editing && <button type="button" onClick={()=>{setEditing(null); setActionError(""); setForm({name:"",description:"",image:"",isActive:true});}} className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700">Cancel</button>}
          </div>
        </form>
        <div className="min-w-0 lg:col-span-2">
          <div className="relative mb-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input id="field-query" name="query" aria-label="query" value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search categories..." className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" />
          </div>
          {resource.loading && <LoadingState label="Loading categories..." />}
          {resource.error && <ErrorState message={resource.error} onRetry={resource.reload} />}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-5 py-3 font-semibold">Category</th><th className="px-5 py-3 font-semibold">Image</th><th className="px-5 py-3 font-semibold">Status</th><th className="px-5 py-3 text-right font-semibold">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {paged.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-4"><div className="flex items-center gap-2"><FolderTree className="h-4 w-4 flex-none text-slate-400" /><div className="min-w-0"><p className="font-medium text-slate-900">{c.name}</p>{c.description && <p className="text-xs text-slate-500">{c.description}</p>}</div></div></td>
                      <td className="px-5 py-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={c.image} alt={c.name} className="h-10 w-14 rounded-md object-cover" />
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${c.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                          {c.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-4"><div className="flex justify-end gap-2"><button onClick={()=>startEdit(c)} className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50" aria-label={`Edit ${c.name}`}><Pencil className="h-4 w-4" /></button><button onClick={()=>{setActionError(""); setDeleteId(c.id);}} className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50" aria-label={`Delete ${c.name}`}><Trash2 className="h-4 w-4" /></button></div></td>
                    </tr>
                  ))}
                  {!resource.loading && paged.length === 0 && <tr><td colSpan={4} className="px-5 py-10 text-center text-slate-500">No categories found.</td></tr>}
                </tbody>
              </table>
            </div>
            {!resource.loading && totalPages > 1 && (
              <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
                <p className="text-sm text-slate-500">Page {page} of {totalPages}</p>
                <div className="flex items-center gap-2">
                  <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"><ChevronLeft className="h-4 w-4" /> Prev</button>
                  <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Next <ChevronRight className="h-4 w-4" /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <ConfirmDialog open={!!deleteId} title="Delete category?" description="Categories with attached listings cannot be deleted. Remove or reassign their listings first." confirmLabel="Delete" danger busy={busy} onCancel={()=>setDeleteId(null)} onConfirm={doDelete} />
    </div>
  );
}
