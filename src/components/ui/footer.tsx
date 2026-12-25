import Link from "next/link";
import { ShoppingBag, Mail, MapPin, Phone } from "lucide-react";
import { NewsletterForm } from "./newsletter-form";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.92 3.78-3.92 1.1 0 2.24.2 2.24.2v2.47H15.2c-1.24 0-1.63.78-1.63 1.58v1.88h2.78l-.44 2.91h-2.34V20A10 10 0 0 0 22 12.06Z" />
    </svg>
  );
}
function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}
function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M7 2C4.24 2 2 4.24 2 7v10c0 2.76 2.24 5 5 5h10c2.76 0 5-2.24 5-5V7c0-2.76-2.24-5-5-5H7zm0 2h10c1.66 0 3 1.34 3 3v10c0 1.66-1.34 3-3 3H7c-1.66 0-3-1.34-3-3V7c0-1.66 1.34-3 3-3zm11 1.5a1 1 0 100 2 1 1 0 000-2zM12 7a5 5 0 100 10 5 5 0 000-10zm0 2a3 3 0 110 6 3 3 0 010-6z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-5 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2 font-bold text-white">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 text-white">
              <ShoppingBag className="h-5 w-5" />
            </span>
            <span className="text-lg tracking-tight">
              Beche<span className="text-emerald-400">daw</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-slate-400">
            A trusted community marketplace for buying and selling pre-owned goods in Bangladesh. Verified sellers, secure payments, real value.
          </p>
          <div className="mt-5 flex gap-3">
            {[
              { Icon: FacebookIcon, label: "Facebook" },
              { Icon: XIcon, label: "X" },
              { Icon: InstagramIcon, label: "Instagram" },
            ].map(({ Icon, label }) => (
              <a key={label} href="#" aria-label={label} className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-slate-300 transition hover:bg-emerald-500 hover:text-white">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white">Marketplace</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/listings" className="hover:text-emerald-400">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:text-emerald-400">Categories</Link></li>
            <li><Link href="/become-seller" className="hover:text-emerald-400">Become a Seller</Link></li>
            <li><Link href="/dashboard" className="hover:text-emerald-400">My Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-white">Company</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/about" className="hover:text-emerald-400">About Us</Link></li>
            <li><Link href="/contact" className="hover:text-emerald-400">Contact</Link></li>
            <li><Link href="/terms" className="hover:text-emerald-400">Terms of Service</Link></li>
            <li><Link href="/privacy" className="hover:text-emerald-400">Privacy Policy</Link></li>
          </ul>
        </div>

        <NewsletterForm />

        <div>
          <h4 className="text-sm font-semibold text-white">Contact</h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-emerald-400" /><span>Dhaka, Bangladesh</span></li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-emerald-400" /><span>+880 1700-000000</span></li>
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-emerald-400" /><span>support@bechedaw.com</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 Bechedaw.com. All rights reserved.</p>
          <p>Built with trust for the Bangladeshi community.</p>
        </div>
      </div>
    </footer>
  );
}

