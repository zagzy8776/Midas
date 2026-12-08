"use client";

import Link from "next/link";
import NewsletterForm from "./NewsletterForm";
import NotificationOptIn from "@/components/notifications/NotificationOptIn";

const SHOP_LINKS = [
  { label: "New arrivals", href: "/category/new-arrivals" },
  { label: "Women", href: "/category/women" },
  { label: "Bags", href: "/category/women-bags" },
  { label: "Leather goods", href: "/category/women-leather-goods" },
  { label: "Sale", href: "/sale" },
];

const HELP_LINKS = [
  { label: "Customer care", href: "/customer-care" },
  { label: "Contact us", href: "/customer-care" },
  { label: "Delivery & returns", href: "/delivery-returns" },
  { label: "Track your order", href: "/track-order" },
  { label: "FAQs", href: "/faqs" },
];

const ABOUT_LINKS = [
  { label: "About Midas", href: "/about" },
  { label: "Terms of use", href: "/terms" },
  { label: "Privacy policy", href: "/privacy-policy" },
  { label: "Cookie preferences", href: "/cookies" },
  { label: "Accessibility", href: "/accessibility" },
];

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title}>
      <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
        {title}
      </h3>
      <ul className="mt-5 space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className="inline-block text-[13px] leading-5 text-white/80 transition-colors hover:text-white"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  return (
    <footer className="mt-auto bg-[#171715] text-white">
      <div className="mx-auto max-w-[1440px] px-5 pb-12 pt-14 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20">
        <div className="grid grid-cols-1 gap-12 border-b border-white/15 pb-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20 lg:pb-16">
          <div className="max-w-[520px]">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/55">
              The Midas edit
            </p>
            <Link
              href="/"
              aria-label="Midas home"
              className="mt-4 inline-block font-serif text-[42px] font-semibold uppercase leading-none tracking-[0.08em] text-white sm:text-[50px]"
            >
              MIDAS
            </Link>
            <p className="mt-5 max-w-[390px] text-[14px] leading-7 text-white/65">
              A considered edit of fashion, beauty and everyday pieces. Find
              something worth keeping.
            </p>
          </div>

          <div className="max-w-[560px] lg:justify-self-end">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
              Notes from Midas
            </p>
            <h2 className="mt-3 font-serif text-[27px] leading-tight text-white sm:text-[32px]">
              Good finds, delivered occasionally.
            </h2>
            <p className="mt-3 max-w-[430px] text-[13px] leading-6 text-white/65">
              Be first to hear about new arrivals, considered edits and
              occasional offers.
            </p>
            <div className="mt-6 [--color-ink:#fff] [--color-line:rgba(255,255,255,0.28)] [--color-onyx-deep:#fff]">
              <div className="[&_input]:!border-white/25 [&_input]:!bg-transparent [&_input]:!text-white [&_input]:placeholder:!text-white/45 [&_button]:!bg-white [&_button]:!text-[#171715] [&_label]:!text-white/65 [&_a]:!text-white [&_p]:!text-white/80">
                <NewsletterForm idPrefix="footer" source="footer" />
              </div>
            </div>
            <NotificationOptIn className="mt-6 text-white [&_span]:!text-white/75 [&_button]:!border-white/35 [&_button]:!text-white [&_button:hover]:!bg-white [&_button:hover]:!text-[#171715]" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 border-b border-white/15 py-12 sm:grid-cols-3 lg:grid-cols-4 lg:py-14">
          <FooterLinks title="Discover" links={SHOP_LINKS} />
          <FooterLinks title="Customer care" links={HELP_LINKS} />
          <FooterLinks title="The details" links={ABOUT_LINKS} />
          <div className="col-span-2 sm:col-span-3 lg:col-span-1">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
              A little more
            </h3>
            <p className="mt-5 max-w-[230px] text-[13px] leading-6 text-white/70">
              Thoughtful selections across style, beauty and the things that
              make everyday life feel considered.
            </p>
            <Link
              href="/"
              className="mt-5 inline-flex border-b border-white/60 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white"
            >
              Explore Midas
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-7 text-[10px] uppercase tracking-[0.12em] text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Midas. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/privacy-policy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/cookies" className="hover:text-white">Cookies</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
