"use client";

import Link from "next/link";

/**
 * MIDAS wordmark used in the mobile header bar.
 *
 * The old component switched between two house brands (and a second "Outlet"
 * identity), which is what made the chrome read as two designs stitched
 * together. MIDAS is a single brand, so this is now one quiet wordmark that
 * always points home.
 */
export default function BrandSwitcher({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="MIDAS home"
      className={`flex h-full items-center ${className}`}
    >
      <span className="wordmark text-[18px] leading-none text-white">Midas</span>
    </Link>
  );
}
