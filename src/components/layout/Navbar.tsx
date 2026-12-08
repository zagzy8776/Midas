"use client";

import { Search, Menu } from "lucide-react";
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
      <div className="flex h-[64px] items-center justify-between border-b border-white/10 bg-onyx px-4 text-white sm:px-6 lg:hidden">
        <BrandSwitcher />
        <div className="flex h-full items-center gap-4">
          <button type="button" onClick={() => setIsSearchOpen(true)} aria-label="Search products" className="flex h-11 w-9 items-center justify-center text-white/90 transition-opacity hover:opacity-60">
            <Search className="h-[19px] w-[19px]" strokeWidth={1.45} />
          </button>
          <ShoppingBagButton count={totalItems} tone="dark" onOpen={() => setIsCartOpen(true)} />
          <button type="button" onClick={() => setIsMenuOpen(true)} aria-label="Open menu" aria-expanded={isMenuOpen} className="flex h-11 w-9 items-center justify-center text-white/90 transition-opacity hover:opacity-60">
            <Menu className="h-[21px] w-[21px]" strokeWidth={1.35} />
          </button>
        </div>
      </div>
    </header>
    <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    <MobileMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onSearch={() => setIsSearchOpen(true)} />
    <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
  </>;
}
