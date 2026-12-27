"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Sparkles, BadgeCheck } from "lucide-react";
import { openBechedawAssistant } from "@/components/ui/bechedaw-assistant";

export function HeroMarketplace3D() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[520px]">
      {/* glow blobs */}
      <div className="absolute -left-6 top-10 h-56 w-56 rounded-full bg-emerald-400/30 blur-3xl animate-pulse-soft" />
      <div className="absolute -right-4 bottom-10 h-64 w-64 rounded-full bg-cyan-400/20 blur-3xl animate-pulse-soft" />

      {/* back card */}
      <motion.div
        className="absolute left-[6%] top-[14%] w-[62%] rotate-[-10deg] rounded-3xl border border-white/40 bg-white/70 p-4 shadow-2xl backdrop-blur-md"
        animate={{ y: [0, -10, 0], rotate: [-10, -8, -10] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200">
          <img src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=900&auto=format&fit=crop" alt="Laptop listing" className="h-full w-full object-cover" />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Electronics</p>
            <p className="text-sm font-semibold text-slate-900">MacBook Air M1</p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">৳72,000</span>
        </div>
      </motion.div>

      {/* front card */}
      <motion.div
        className="absolute right-[2%] top-[28%] w-[66%] rotate-[6deg] rounded-3xl border border-white/60 bg-white/85 p-4 shadow-2xl backdrop-blur-md"
        animate={{ y: [0, -14, 0], rotate: [6, 8, 6] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
      >
        <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-50 to-slate-100">
          <img src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=900&auto=format&fit=crop" alt="Watch listing" className="h-full w-full object-cover" />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500">Fashion</p>
            <p className="text-sm font-semibold text-slate-900">Premium Wrist Watch</p>
          </div>
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">৳4,500</span>
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
          <BadgeCheck className="h-3.5 w-3.5" /> Verified seller
        </div>
      </motion.div>

      {/* floating badges */}
      <motion.div
        className="absolute left-0 top-[6%] inline-flex items-center gap-2 rounded-2xl border border-white/70 bg-white/80 px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-lg backdrop-blur"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600"><ShieldCheck className="h-4 w-4" /></span>
        Secure & Verified
      </motion.div>

      <motion.button
        type="button"
        onClick={() => openBechedawAssistant()}
        aria-label="Open Bechedaw Assistant"
        className="absolute bottom-[8%] left-[10%] inline-flex items-center gap-2 rounded-2xl border border-white/70 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-lg"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300"><Sparkles className="h-4 w-4" /></span>
        AI Shopping Assistant
      </motion.button>

      {/* orbit ring */}
      <div className="absolute inset-[10%] -z-10 rounded-full border border-dashed border-emerald-200/70" />
      <div className="absolute inset-[22%] -z-10 rounded-full bg-gradient-to-br from-emerald-100/60 via-white to-cyan-50/60" />
    </div>
  );
}
