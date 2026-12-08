"use client";

import Link from "next/link";
import NewsletterForm from "./NewsletterForm";
import LocaleSelector from "./LocaleSelector";

const FOOTER_LINKS = [
  { label: "New arrivals", href: "/category/new-arrivals" },
  { label: "Women", href: "/category/women" },
  { label: "Men", href: "/category/men" },
  { label: "Beauty", href: "/category/beauty" },
  { label: "Gifts", href: "/category/gifts" },
  { label: "Customer care", href: "/customer-care" },
];

export default function Footer() {
  return (
    <footer className="bg-[#171715] text-white">
      <div className="mx-auto max-w-[1500px] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-10 border-b border-white/20 py-12 sm:py-16 lg:grid-cols-[1fr_1fr] lg:items-end">
          <div>
            <p className="text-[9px] uppercase tracking-[.22em] text-white/55">The MIDAS world</p>
            <Link href="/" aria-label="MIDAS home" className="mt-4 inline-block font-serif text-4xl tracking-[.08em] text-white sm:text-5xl">MIDAS</Link>
          </div>
          <div className="max-w-[480px] lg:justify-self-end">
            <p className="text-[9px] uppercase tracking-[.2em] text-white/55">Stay in the know</p>
            <h2 className="mt-3 font-serif text-2xl leading-tight sm:text-3xl">A considered note, now and then.</h2>
            <div className="mt-5 [--color-ink:#fff] [--color-line:rgba(255,255,255,0.28)] [--color-onyx-deep:#fff] [&_input]:!border-white/30 [&_input]:!bg-transparent [&_input]:!text-white [&_input]:placeholder:!text-white/50 [&_button]:!bg-white [&_button]:!text-[#171715] [&_label]:!text-white/65 [&_a]:!text-white [&_p]:!text-white/80">
              <NewsletterForm idPrefix="footer" source="footer" />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-7 py-7 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3">{FOOTER_LINKS.map((item) => <Link key={item.label} href={item.href} className="text-[10px] uppercase tracking-[.12em] text-white/70 transition-colors hover:text-white">{item.label}</Link>)}</nav>
          <LocaleSelector variant="footer" align="right" />
        </div>
        <div className="flex flex-col gap-2 border-t border-white/15 py-5 text-[9px] uppercase tracking-[.12em] text-white/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} MIDAS. All rights reserved.</p>
          <p>Style · Beauty · Living</p>
        </div>
      </div>
    </footer>
  );
}
