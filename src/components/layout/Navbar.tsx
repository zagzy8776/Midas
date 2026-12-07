"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import BrandSwitcher from "./BrandSwitcher";
import CartDrawer from "./CartDrawer";
import DesktopNav from "./DesktopNav";
import MobileMenu from "./MobileMenu";
import SearchOverlay from "./SearchOverlay";
import ShoppingBagButton from "./ShoppingBagButton";
import AccountButton from "./AccountButton";
import { WishlistButton } from "./WishlistButton";
import { useCart } from "@/context/CartContext";

const ICON_BTN = "inline-flex items-center justify-center p-1 transition-opacity hover:opacity-60";

function MobileUtilityGlyph() {
  return <span className="flex items-center gap-[3px]"><span aria-hidden="true" className="flex h-[11px] w-[13px] flex-col justify-between"><span className="h-px w-full bg-current" /><span className="h-px w-full bg-current" /><span className="h-px w-full bg-current" /></span><Search className="h-5 w-5" strokeWidth={1.2} /></span>;
}

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const { totalItems } = useCart();

  return <>
    <header className="sticky inset-x-0 top-0 z-50 bg-white">
      <div className="hidden border-b border-hairline bg-white lg:block"><div className="mx-auto flex h-[72px] max-w-[1440px] items-center gap-5 px-8 xl:px-12">
        <Link href="/" aria-label="MIDAS home" className="wordmark shrink-0 text-[24px] text-ink">Midas</Link>
        <button type="button" onClick={() => setIsSearchOpen(true)} aria-label="Search" className="group ml-2 flex h-11 flex-1 items-center gap-2.5 rounded-full bg-[#f2f2f4] px-5 text-left text-[13px] text-muted transition-colors hover:bg-[#ececef]"><Search className="h-4 w-4" strokeWidth={1.6} /> Search for products, brands…</button>
        <div className="ml-auto flex shrink-0 items-center gap-4 text-ink"><WishlistButton /><AccountButton /><ShoppingBagButton count={totalItems} onOpen={() => setIsCartOpen(true)} /></div>
      </div></div>
      <div className="hidden bg-white lg:block"><DesktopNav /></div>
      <div className="flex h-[59px] items-stretch justify-between bg-onyx px-3 text-white sm:px-5 lg:hidden"><BrandSwitcher /><div className="flex items-center gap-3"><ShoppingBagButton count={totalItems} tone="dark" onOpen={() => setIsCartOpen(true)} /><button type="button" onClick={() => setIsMenuOpen(true)} aria-label="Open menu and search" aria-expanded={isMenuOpen} className={ICON_BTN}><MobileUtilityGlyph /></button></div></div>
    </header>
    <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    <MobileMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onSearch={() => setIsSearchOpen(true)} />
    <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
  </>;
}
