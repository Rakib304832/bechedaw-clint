import Link from "next/link";
import {
  ArrowRight,
  ShieldCheck,
  BadgeCheck,
  Users,
  HeartHandshake,
  Target,
  Eye,
  Sparkles,
  CheckCircle2,
  MessageSquareWarning,
  Store,
} from "lucide-react";

export const metadata = {
  title: "About Us",
  description:
    "Learn about Bechedaw.com — a verified community marketplace built to make buying and selling pre-owned goods in Bangladesh safe and simple.",
};

const values = [
  {
    icon: ShieldCheck,
    title: "Trust first",
    desc: "Every seller application and listing goes through review so people can trade with confidence.",
  },
  {
    icon: Users,
    title: "Community powered",
    desc: "We’re building a marketplace for real people in Bangladesh — fair, respectful, and helpful.",
  },
  {
    icon: HeartHandshake,
    title: "Second life, real value",
    desc: "Pre-owned goods deserve a safe place to find new owners instead of going to waste.",
  },
  {
    icon: Sparkles,
    title: "Simple by design",
    desc: "Clear listings, secure payments, and an AI assistant that helps you make better decisions.",
  },
];

const stats = [
  { value: "3", label: "Roles, one platform", note: "Buyer, Seller, Admin" },
  { value: "100%", label: "Listings moderated", note: "Reviewed before going live" },
  { value: "Secure", label: "Payment flow", note: "Server-verified transactions" },
  { value: "BD", label: "Built for Bangladesh", note: "Local community focus" },
];

export default function AboutPage() {
  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative border-b border-slate-200 bg-gradient-to-b from-emerald-50/70 via-white to-white">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_rgba(16,185,129,0.12),_transparent_50%),radial-gradient(ellipse_at_bottom_left,_rgba(14,165,233,0.10),_transparent_50%)]" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Our story
            </p>
            <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl text-balance">
              A safer way to buy & sell{" "}
              <span className="text-emerald-600">pre-owned goods.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-8 text-slate-600">
              Bechedaw.com was built to replace the chaos of unverified social
              media buy-and-sell groups with a structured, secure, and
              community-driven marketplace for Bangladesh.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/listings"
                className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-900/10 transition hover:bg-slate-800"
              >
                Explore listings <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/become-seller"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:border-slate-400 hover:bg-slate-50"
              >
                Become a seller
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-2xl">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100">
                <img
                  src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1400&auto=format&fit=crop"
                  alt="People collaborating in a community"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div className="absolute -bottom-5 -left-4 rounded-2xl border border-white/70 bg-white/90 px-5 py-4 shadow-xl backdrop-blur sm:-left-8">
              <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <BadgeCheck className="h-5 w-5 text-emerald-600" />
                Verified. Moderated. Trusted.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Built for real community trade.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Problem / Solution */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
            Why Bechedaw exists
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            From messy groups to a trusted marketplace
          </h2>
          <p className="mt-3 text-slate-600">
            Buying pre-owned shouldn’t feel risky. We fixed what informal
            buy-and-sell groups get wrong.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-rose-100 bg-rose-50/50 p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
              <MessageSquareWarning className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-semibold text-slate-900">
              The old way: social media groups
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              {[
                "Unverified sellers and fake listings",
                "No structured order or payment protection",
                "Hard to search, filter, or compare fairly",
                "No accountability after a bad deal",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-rose-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-emerald-100 bg-emerald-50/50 p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <Store className="h-6 w-6" />
            </div>
            <h3 className="mt-5 text-xl font-semibold text-slate-900">
              The Bechedaw way: structured & secure
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              {[
                "Verified sellers with an admin-reviewed application flow",
                "Moderated listings before they go public",
                "Secure, server-verified payments and order tracking",
                "Reviews tied to real delivered orders, plus an AI shopping assistant",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Mission / Vision */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-slate-900">Our mission</h2>
            <p className="mt-3 leading-7 text-slate-600">
              To make buying and selling pre-owned goods in Bangladesh safe,
              simple, and trustworthy — by giving the community a verified
              platform where every listing, seller, and payment is handled with
              care.
            </p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-2xl font-bold text-slate-900">Our vision</h2>
            <p className="mt-3 leading-7 text-slate-600">
              A Bangladesh where pre-owned trade is the smart first choice: less
              waste, more value, and a community marketplace people can rely on
              without second-guessing.
            </p>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
            What we stand for
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Built on trust, built for people
          </h2>
          <p className="mt-3 text-slate-600">
            The principles that shape every feature on Bechedaw.
          </p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div
              key={v.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <v.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-900">{v.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats / trust band */}
      <section className="border-y border-slate-200 bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p className="text-3xl font-bold text-emerald-400">{s.value}</p>
                <p className="mt-2 font-semibold text-white">{s.label}</p>
                <p className="mt-1 text-sm text-slate-400">{s.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 px-8 py-14 text-white shadow-2xl sm:px-14">
          <div className="absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-16 left-10 h-56 w-56 rounded-full bg-black/10 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Join the Bechedaw community
              </h2>
              <p className="mt-3 max-w-xl text-emerald-50">
                Whether you’re buying your next great find or giving an item a
                second life — do it with trust.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-emerald-700 shadow-lg transition hover:bg-emerald-50"
              >
                Create free account <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Contact us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
