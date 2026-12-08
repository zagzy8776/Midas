"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, ArrowUpRight } from "lucide-react";
import LocaleSelector from "./LocaleSelector";
import { useCart } from "@/context/CartContext";

interface MobileMenuProps { isOpen: boolean; onClose: () => void; onSearch?: () => void; }

const MENU_ITEMS = [
  { label: "New arrivals", href: "/category/new-arrivals", image: "/home/holiday/tile-new-arrivals.jpg", note: "The latest arrivals" },
  { label: "Women", href: "/category/women", image: "/home/holiday/tile-editorial-womens.jpg", note: "A considered wardrobe" },
  { label: "Men", href: "/category/men", image: "/home/holiday/tile-mens.jpg", note: "Everyday essentials" },
  { label: "Beauty", href: "/category/beauty", image: "/home/holiday/tile-gifts.jpg", note: "The beauty edit" },
  { label: "Home", href: "/category/lifestyle", image: "/home/holiday/packshot-bowling.jpg", note: "Objects for living" },
  { label: "Gifts", href: "/category/gifts", image: "/home/holiday/tile-gifts.jpg", note: "Thoughtful gestures" },
  { label: "Journal", href: "/category/season-edit", image: "/home/holiday/season-band.jpg", note: "Stories and inspiration" },
];

export default function MobileMenu({ isOpen, onClose, onSearch }: MobileMenuProps) {
  const [active, setActive] = useState(MENU_ITEMS[0]);
  const { totalItems } = useCart();

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); };
  }, [isOpen, onClose]);

  if (!isOpen) return null;
  const openSearch = () => { onClose(); onSearch?.(); };

  return (
    <div className="midas-menu-backdrop fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="MIDAS navigation" onClick={onClose}>
      <aside className="midas-menu-panel absolute inset-0 flex h-[100dvh] w-full flex-col overflow-y-auto bg-[#f8f7f4] text-[#171715]" onClick={(event) => event.stopPropagation()}>
        <header className="flex h-[62px] shrink-0 items-center justify-between border-b border-black/10 px-5 sm:px-8">
          <Link href="/" onClick={onClose} aria-label="MIDAS home" className="wordmark text-[19px] text-[#171715]">Midas</Link>
          <button type="button" onClick={onClose} aria-label="Close menu" className="p-2"><X className="h-5 w-5" strokeWidth={1.4} /></button>
        </header>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_42%] gap-3 px-5 py-6 sm:grid-cols-[1fr_46%] sm:gap-7 sm:px-8">
          <nav aria-label="Shop departments" className="flex flex-col justify-center">
            <p className="mb-5 text-[9px] uppercase tracking-[.22em] text-[#8a7656]">Explore MIDAS</p>
            <ul className="space-y-5 sm:space-y-7">
              {MENU_ITEMS.map((item) => <li key={item.label}>
                <button type="button" onClick={() => setActive(item)} onMouseEnter={() => setActive(item)} aria-pressed={active.label === item.label} className={"group flex w-full items-center justify-between gap-2 text-left font-serif text-[clamp(1.15rem,5vw,2rem)] leading-none transition-colors duration-200 " + (active.label === item.label ? "text-[#171715]" : "text-[#9b9891]")}>
                  <span>{item.label}</span><ArrowUpRight className={"h-4 w-4 shrink-0 transition-opacity duration-200 " + (active.label === item.label ? "opacity-100" : "opacity-0")} strokeWidth={1.4} />
                </button>
              </li>)}
            </ul>
          </nav>

          <div className="flex min-h-0 flex-col justify-center">
            <Link href={active.href} onClick={onClose} className="group relative block aspect-[3/4] overflow-hidden bg-[#e8e4dc]">
              <Image key={active.image} src={active.image} alt={active.label} fill sizes="(max-width: 640px) 42vw, 46vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.025]" />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-3 pb-4 pt-12 text-white sm:px-4 sm:pb-5"><span className="block text-[8px] uppercase tracking-[.18em] text-white/75">{active.note}</span><span className="mt-2 block text-[12px] uppercase tracking-[.1em]">Discover <span aria-hidden="true">↗</span></span></span>
            </Link>
            <p className="mt-3 text-[8px] uppercase tracking-[.16em] text-[#77736d]">Selected edit · 0{MENU_ITEMS.findIndex((item) => item.label === active.label) + 1}</p>
          </div>
        </div>

        <div className="shrink-0 border-t border-black/10 px-5 py-4 sm:px-8">
          <button type="button" onClick={openSearch} className="flex w-full items-center gap-3 border-b border-black/20 py-3 text-left text-[12px] text-[#6d6962]"><Search className="h-4 w-4" strokeWidth={1.4} /> Search the collection</button>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 text-[10px] tracking-[.08em] text-[#55514b]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3"><Link href="/customer-care" onClick={onClose}>My account →</Link><Link href="/customer-care" onClick={onClose}>Customer care →</Link><span>Bag · {totalItems}</span></div>
            <LocaleSelector variant="footer" align="right" />
          </div>
        </div>
      </aside>
    </div>
  );
}
