"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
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
  return <span className="flex items-center gap-4"><Search className="h-[19px] w-[19px]" strokeWidth={1.2} /><span aria-hidden="true" className="flex h-[12px] w-[16px] flex-col justify-between"><span className="h-px w-full bg-current" /><span className="h-px w-full bg-current" /><span className="h-px w-full bg-current" /></span></span>;
}

export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const { totalItems } = useCart();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setIsCompact(window.scrollY > 36));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <>
    <header className={`midas-header sticky inset-x-0 top-0 z-50 text-white ${isCompact ? "midas-header--compact" : ""}`}>
      <div className="midas-header-announcement flex h-[27px] items-center justify-center border-b border-white/10 px-3 text-center">
        <span>THE GOLDEN STANDARD</span>
      </div>
      <div className="midas-header-main mx-auto grid h-[76px] max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 lg:h-[88px] lg:px-12">
        <div className="hidden items-center lg:flex">
          <button type="button" onClick={() => setIsSearchOpen(true)} aria-label="Open search" className={`${ICON_BTN} gap-2 text-white/80 hover:text-white`}>
            <Search className="h-[19px] w-[19px]" strokeWidth={1.25} />
            <span className="text-[9px] uppercase tracking-[0.18em]">Search</span>
          </button>
        </div>
        <BrandSwitcher className="justify-self-center" />
        <div className="flex items-center justify-self-end gap-5 text-white sm:gap-7">
          <div className="hidden items-center gap-7 lg:flex">
            <WishlistButton />
            <AccountButton />
          </div>
          <ShoppingBagButton count={totalItems} tone="dark" onOpen={() => setIsCartOpen(true)} className="midas-header-icon" />
          <button type="button" onClick={() => setIsMenuOpen(true)} aria-label="Open menu and search" aria-expanded={isMenuOpen} className={`${ICON_BTN} lg:hidden`}>
            <MobileUtilityGlyph />
          </button>
        </div>
      </div>
      <div className="hidden border-t border-white/10 lg:block">
        <DesktopNav />
      </div>
      <div className="flex h-[37px] items-center justify-center gap-7 border-t border-white/10 px-4 lg:hidden">
        <span className="text-[8px] uppercase tracking-[0.24em] text-white/55">Curated with intention</span>
      </div>
    </header>
    <SearchOverlay isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    <MobileMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} onSearch={() => setIsSearchOpen(true)} />
    <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
  </>;
}
