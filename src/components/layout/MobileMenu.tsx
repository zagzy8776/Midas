"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Minus, Plus, Search, X } from "lucide-react";
import { NAV_ITEMS, NavItem } from "@/lib/nav";
import { useCart } from "@/context/CartContext";

interface MobileMenuProps { isOpen: boolean; onClose: () => void; onSearch?: () => void; }

const TAB_CONFIG = [
  { label: "New", source: "New Arrivals" }, { label: "Women", source: "Women" }, { label: "Men", source: "Men" },
  { label: "Get Inspired", source: "MIDAS WORLD" }, { label: "Gifts", source: "Gifts" }, { label: "World", source: "MIDAS WORLD" },
];

const getItem = (label: string): NavItem => NAV_ITEMS.find((item) => item.label === label) ?? NAV_ITEMS[0];

export default function MobileMenu({ isOpen, onClose, onSearch }: MobileMenuProps) {
  const [activeTab, setActiveTab] = useState("New");
  const [expanded, setExpanded] = useState<string | null>(null);
  const { totalItems } = useCart();
  const activeItem = useMemo(() => getItem(TAB_CONFIG.find((tab) => tab.label === activeTab)?.source ?? "New Arrivals"), [activeTab]);
  const groups = activeItem.groups ?? [{ title: activeItem.label, href: activeItem.href, children: activeItem.children ?? [] }];

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); };
  }, [isOpen, onClose]);

  useEffect(() => { setExpanded(null); }, [activeTab]);

  if (!isOpen) return null;

  return <div className="midas-menu-backdrop fixed inset-0 z-[70] flex items-center justify-center px-3 py-4 sm:px-5 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation" onClick={onClose}>
    <aside className="midas-menu-panel flex max-h-[90svh] w-full max-w-[460px] flex-col overflow-hidden rounded-[22px] border border-white/60 bg-white/80 text-ink shadow-[0_24px_80px_rgba(0,0,0,0.24)] backdrop-blur-2xl" onClick={(event) => event.stopPropagation()}>
      <div className="flex h-[58px] shrink-0 items-center justify-between border-b border-black/10 px-5">
        <Link href="/" onClick={onClose} aria-label="MIDAS home" className="wordmark text-[18px] leading-none text-ink">Midas</Link>
        <button type="button" onClick={onClose} aria-label="Close menu" className="rounded-full p-2 text-ink transition-colors hover:bg-black/5"><X className="h-5 w-5" strokeWidth={1.5} /></button>
      </div>
      <div className="shrink-0 px-5 pb-4 pt-4">
        <button type="button" onClick={onSearch} className="flex h-11 w-full items-center gap-2.5 rounded-full border border-black/10 bg-white/65 px-4 text-left text-[13px] text-muted transition-colors hover:bg-white"><Search className="h-4 w-4" strokeWidth={1.5} /> Search products and brands</button>
      </div>
      <div className="hide-scrollbar shrink-0 overflow-x-auto border-b border-black/10 px-5">
        <div className="flex min-w-max gap-6">
          {TAB_CONFIG.map((tab) => <button key={tab.label} type="button" onClick={() => setActiveTab(tab.label)} className={`relative whitespace-nowrap pb-3 text-[13px] ${activeTab === tab.label ? "font-semibold text-ink after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-ink" : "font-medium text-ink-soft"}`}>{tab.label}</button>)}
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-5">
        <Link href={activeItem.href} onClick={onClose} className="mb-6 block text-[20px] font-semibold leading-tight text-ink">Shop {activeTab}</Link>
        <div className="space-y-6">
          {groups.map((group) => { const isExpanded = expanded === group.title; return <section key={group.title}>
            <button type="button" onClick={() => setExpanded(isExpanded ? null : group.title)} aria-expanded={isExpanded} className="flex w-full items-center justify-between border-b border-black/10 pb-3 text-left text-[17px] font-medium leading-tight text-ink"><span>{group.title}</span>{isExpanded ? <Minus className="h-4 w-4" strokeWidth={1.5} /> : <Plus className="h-4 w-4" strokeWidth={1.5} />}</button>
            <div className={`grid transition-[grid-template-rows,opacity] duration-200 ${isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}><div className="overflow-hidden"><ul className="space-y-3 pb-2 pt-4">{group.children.map((child) => <li key={`${child.href}-${child.label}`}><Link href={child.href} onClick={onClose} className="block text-[15px] leading-tight text-ink-soft hover:text-ink">{child.label}</Link></li>)}</ul></div></div>
          </section>; })}
        </div>
      </div>
      <div className="grid shrink-0 grid-cols-3 border-t border-black/10 bg-white/35 text-center">
        <Link href="/customer-care" onClick={onClose} className="flex min-h-[48px] items-center justify-center text-[10px] font-medium uppercase tracking-[0.1em]">Login</Link>
        <span className="flex min-h-[48px] items-center justify-center border-x border-black/10 text-[10px] font-medium uppercase tracking-[0.08em]">Portugal / EUR €</span>
        <Link href="/customer-care" onClick={onClose} className="flex min-h-[48px] items-center justify-center text-[10px] font-medium uppercase tracking-[0.1em]">Help</Link>
      </div>
      <span className="sr-only">Shopping bag contains {totalItems} {totalItems === 1 ? "item" : "items"}</span>
    </aside>
  </div>;
}
