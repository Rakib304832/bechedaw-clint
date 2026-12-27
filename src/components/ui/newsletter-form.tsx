"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "done">("idle");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    // UI-only newsletter section; no backend submission.
    setState("done");
    setEmail("");
  };

  return (
    <div>
      <h4 className="text-sm font-semibold text-white">Newsletter</h4>
      <p className="mt-4 text-sm text-slate-400">
        Get marketplace updates and fresh listings in your inbox.
      </p>
      {state === "done" ? (
        <p className="mt-4 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          Thanks for subscribing! (Demo preview — no email was sent.)
        </p>
      ) : (
        <form onSubmit={submit} className="mt-4 flex gap-2">
          <input
            id="newsletter-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-label="Newsletter email"
            className="min-w-0 flex-1 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400"
          />
          <button
            type="submit"
            aria-label="Subscribe to newsletter"
            className="inline-flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-emerald-500 text-white transition hover:bg-emerald-600"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      )}
    </div>
  );
}
