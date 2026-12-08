"use client";

import Link from "next/link";

/** Centered MIDAS wordmark and quiet house line for the editorial storefront header. */
export default function BrandSwitcher({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="MIDAS home"
      className={`flex h-full flex-col items-center justify-center gap-1.5 ${className}`}
    >
      <span className="wordmark text-[22px] leading-none tracking-[0.22em] text-white sm:text-[24px]">Midas</span>
      <span className="text-[7px] font-medium uppercase leading-none tracking-[0.28em] text-[#c9b18a]">The Golden Standard</span>
    </Link>
  );
}
