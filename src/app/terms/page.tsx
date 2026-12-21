import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";

export const metadata = {
  title: "Terms of Service",
  description: "Terms governing the use of Bechedaw.com.",
};

const sections = [
  {
    title: "Using Bechedaw",
    body: "Bechedaw is a community marketplace for buying and selling pre-owned goods in Bangladesh. By using this site, you agree to use it lawfully, provide accurate information, and treat other community members respectfully.",
  },
  {
    title: "Accounts and roles",
    body: "You are responsible for keeping your account credentials secure. Buyers, sellers, and admins have different access levels. Seller accounts require admin approval before listings can be published.",
  },
  {
    title: "Listings and moderation",
    body: "Sellers must describe items honestly, including condition and known flaws. Every listing is reviewed by an admin before it appears publicly. We may remove listings that are misleading, prohibited, or unsafe.",
  },
  {
    title: "Orders and payments",
    body: "Orders are confirmed only after payment is verified by the backend service. Buyers and sellers should complete handoff through the platform and avoid off-platform payments, which are not covered by buyer protection.",
  },
  {
    title: "Reviews",
    body: "Buyers may leave one review per delivered order. Reviews must be truthful and related to a real transaction. Abusive or fabricated reviews may be removed.",
  },
  {
    title: "Changes",
    body: "These terms may be updated as the platform evolves. Material changes will be communicated to users through the site.",
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-8 sm:p-10">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <FileText className="h-5 w-5" />
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Terms of Service</h1>
        <p className="mt-3 text-slate-600">
          The ground rules that keep Bechedaw safe and trustworthy for everyone.
        </p>
        <p className="mt-2 text-xs text-slate-500">
          Demo summary for the client UI — not legal advice. Final wording is provided by the live service.
        </p>
      </div>

      <div className="mt-10 space-y-5">
        {sections.map((s, i) => (
          <section key={s.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-slate-900">
              <span className="mr-2 text-emerald-600">{String(i + 1).padStart(2, "0")}</span>
              {s.title}
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-600">{s.body}</p>
          </section>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <p className="text-sm text-slate-600">Questions about these terms?</p>
        <Link href="/contact" className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
          Contact us <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
