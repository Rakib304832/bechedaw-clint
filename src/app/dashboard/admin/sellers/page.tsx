"use client";

import { useMemo, useState } from "react";
import {
  BadgeCheck,
  Check,
  X,
  Clock,
  Mail,
  User,
  Store,
} from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/dashboard/ui";
import { sellerApplications } from "@/lib/mock-data";
import type { SellerApplication } from "@/lib/types";

const tabs = ["All", "Pending", "Approved", "Rejected"] as const;

export default function AdminSellersPage() {
  const [active, setActive] = useState<(typeof tabs)[number]>("All");
  const [applications, setApplications] = useState<SellerApplication[]>(sellerApplications);

  const filtered = useMemo(
    () =>
      applications.filter(
        (a) => active === "All" || a.status.toLowerCase() === active.toLowerCase()
      ),
    [applications, active]
  );

  const decide = (id: string, status: SellerApplication["status"]) => {
    setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Seller applications"
        description="Review and approve sellers before they can list on Bechedaw."
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-sm text-amber-700">Pending review</p>
          <p className="mt-2 text-2xl font-bold text-amber-900">{applications.filter((a) => a.status === "pending").length}</p>
          <p className="mt-2 flex items-center gap-1 text-xs text-amber-700"><Clock className="h-3.5 w-3.5" /> Awaiting decision</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm text-emerald-700">Approved</p>
          <p className="mt-2 text-2xl font-bold text-emerald-900">{applications.filter((a) => a.status === "approved").length}</p>
          <p className="mt-2 text-xs text-emerald-700">Can list items</p>
        </div>
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-5">
          <p className="text-sm text-rose-700">Rejected</p>
          <p className="mt-2 text-2xl font-bold text-rose-900">{applications.filter((a) => a.status === "rejected").length}</p>
          <p className="mt-2 text-xs text-rose-700">Did not meet guidelines</p>
        </div>
      </div>

      <div className="mt-6 inline-flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setActive(t)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              active === t
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {t} <span className="ml-1 opacity-60">{applications.filter((a) => t === "All" || a.status.toLowerCase() === t.toLowerCase()).length}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {filtered.length > 0 ? (
          filtered.map((app) => (
            <div key={app.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="inline-flex h-11 w-11 flex-none items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
                    <Store className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-slate-900">{app.businessName}</h2>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{app.businessDescription}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {app.userName}</span>
                      <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {app.email}</span>
                      <span>Submitted {app.submittedAt}</span>
                    </div>
                  </div>
                </div>

                {app.status === "pending" ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => decide(app.id, "approved")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-4 w-4" /> Approve
                    </button>
                    <button
                      onClick={() => decide(app.id, "rejected")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 px-4 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50"
                    >
                      <X className="h-4 w-4" /> Reject
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => decide(app.id, "pending")}
                    className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Reset to pending
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <BadgeCheck className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-4 text-lg font-semibold text-slate-900">No applications here</p>
            <p className="mt-2 text-sm text-slate-600">Try a different status filter.</p>
          </div>
        )}
      </div>

      <p className="mt-5 text-xs text-slate-500">Demo moderation — decisions are local to this session only.</p>
    </div>
  );
}
