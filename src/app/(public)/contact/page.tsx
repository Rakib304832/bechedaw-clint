import { Mail, MapPin, Phone, Clock, MessageSquare } from "lucide-react";
import { ContactForm } from "./contact-form";

export const metadata = {
  title: "Contact",
  description:
    "Get in touch with the Bechedaw.com team for support, seller questions, or marketplace help.",
};

const contactCards = [
  {
    icon: Mail,
    title: "Email us",
    value: "support@bechedaw.com",
    note: "We reply within 1 business day.",
  },
  {
    icon: Phone,
    title: "Call us",
    value: "+880 1700-000000",
    note: "Sat–Thu, 10:00 AM – 6:00 PM (BST).",
  },
  {
    icon: MapPin,
    title: "Location",
    value: "Dhaka, Bangladesh",
    note: "Serving communities across Bangladesh.",
  },
  {
    icon: Clock,
    title: "Support hours",
    value: "10:00 AM – 6:00 PM",
    note: "Saturday to Thursday (closed Friday).",
  },
];

const faqs = [
  {
    q: "How do I become a seller on Bechedaw?",
    a: "Create an account, then open the “Become a Seller” page and submit your application with your business details and NID/document. Our admin team reviews applications before granting seller access.",
  },
  {
    q: "Are listings verified before they go live?",
    a: "Yes. Every product listing submitted by a seller is reviewed by an admin. Only approved listings appear publicly on the marketplace.",
  },
  {
    q: "Is payment safe on Bechedaw?",
    a: "Payments are handled through trusted gateways and verified on the server side. We never confirm an order from frontend-only data, which helps protect both buyers and sellers.",
  },
  {
    q: "How do I report a suspicious listing or user?",
    a: "Use the “Report this listing” action on a listing page, or contact us through this form with the listing link and details. Our team will investigate promptly.",
  },
  {
    q: "Can I leave a review for a purchase?",
    a: "Yes. After an order is marked as delivered, the buyer can leave one rating and review for that order from their dashboard.",
  },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 px-6 py-10 sm:px-10">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-emerald-200/40 blur-3xl" />
        <div className="absolute -bottom-10 left-10 h-40 w-40 rounded-full bg-cyan-200/40 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-semibold text-emerald-700">
            <MessageSquare className="h-3.5 w-3.5" /> Support &amp; contact
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            We&apos;re here to help
          </h1>
          <p className="mt-3 text-slate-600">
            Have a question about buying, selling, or your account? Send us a
            message and our team will get back to you.
          </p>
        </div>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {contactCards.map((c) => (
          <div
            key={c.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <c.icon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 font-semibold text-slate-900">{c.title}</h2>
            <p className="mt-1 text-sm font-medium text-slate-800">{c.value}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">{c.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Send us a message
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Fill out the form and we&apos;ll respond as soon as possible.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-slate-900">Quick answers</h2>
            <p className="mt-2 text-sm text-slate-600">
              Common questions before you reach out.
            </p>
            <div className="mt-6 space-y-3">
              {faqs.map((f, i) => (
                <details
                  key={f.q}
                  className="group rounded-2xl border border-slate-200 bg-white p-4 open:shadow-sm"
                  {...(i === 0 ? { open: true } : {})}
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-slate-900">
                    <span className="text-sm">{f.q}</span>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500 group-open:bg-emerald-50 group-open:text-emerald-700">
                      <span className="group-open:hidden">+</span>
                      <span className="hidden group-open:inline">−</span>
                    </span>
                  </summary>
                  <p className="mt-3 text-sm leading-6 text-slate-600">{f.a}</p>
                </details>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
            <p className="text-sm font-semibold text-emerald-900">Need help with an order?</p>
            <p className="mt-1 text-sm text-emerald-800">
              Include your order ID in the message so we can assist you faster.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
