import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";

export const metadata = {
  title: "Privacy Policy",
  description: "How Bechedaw.com handles your information.",
};

const sections = [
  {
    title: "What we collect",
    body: "To operate the marketplace we collect the information you provide — account details, listings, orders, and reviews — plus basic technical data needed to keep the site secure and functioning.",
  },
  {
    title: "How we use it",
    body: "Your information is used to create and manage your account, publish and moderate listings, process orders, enable communication between buyers and sellers, and improve the marketplace experience.",
  },
  {
    title: "Sharing",
    body: "Buyers and sellers see only the information needed to complete a transaction, such as a seller's public profile or a buyer's delivery details. We do not sell personal information to third parties.",
  },
  {
    title: "Security",
    body: "Authentication, payments, and sensitive operations are handled by the backend service. Secrets are never stored in this client repository. Use strong, unique passwords and keep your credentials private.",
  },
  {
    title: "Your choices",
    body: "You can update your profile, manage your listings and reviews, and request account removal through support. Demo actions in this client preview are local to your session only.",
  },
  {
    title: "Contact",
    body: "If you have questions about privacy or want to make a request, reach out through the contact page and include the relevant account or order details.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-sky-50 via-white to-emerald-50 p-8 sm:p-10">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
          <LockKeyhole className="h-5 w-5" />
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Privacy Policy</h1>
        <p className="mt-3 text-slate-600">
          A plain-language overview of how Bechedaw handles your information.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Demo summary for the client UI — not legal advice. Final wording is provided by the live service.
        </p>
      </div>

      <div className="mt-10 space-y-5">
        {sections.map((s, i) => (
          <section key={s.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900">
              <span className="mr-2 text-sky-600">{String(i + 1).padStart(2, "0")}</span>
              {s.title}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{s.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <p className="text-sm text-slate-600">Want to see the terms instead?</p>
        <Link href="/terms" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          Terms of Service <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
