import Image from "next/image";
import type { ReactNode } from "react";
import Link from "next/link";
import ProductCarousel from "@/components/home/ProductCarousel";

const edits = [
  { name: "Women", href: "/category/women", image: "/home/holiday/tile-editorial-womens.jpg" },
  { name: "Men", href: "/category/men", image: "/home/holiday/tile-mens.jpg" },
  { name: "Beauty", href: "/category/beauty", image: "/home/holiday/tile-gifts.jpg" },
  { name: "Home", href: "/category/lifestyle", image: "/home/holiday/packshot-bowling.jpg" },
  { name: "Gifts", href: "/category/gifts", image: "/home/holiday/tile-gifts.jpg" },
  { name: "New arrivals", href: "/category/new-arrivals", image: "/home/holiday/tile-new-arrivals.jpg" },
];

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[9px] font-medium uppercase tracking-[.24em] text-[#8a7656]">{children}</p>;
}

export default function MidasHomeEditorial() {
  return (
    <div className="midas-home">
      <section className="relative min-h-[calc(100svh-59px)] overflow-hidden bg-[#171715] text-white lg:min-h-[min(850px,calc(100svh-122px))]">
        <Image src="/home/holiday/hero-desktop.jpg" alt="MIDAS fashion campaign" fill priority sizes="100vw" className="object-cover object-center" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/10" />
        <div className="relative mx-auto flex min-h-[calc(100svh-59px)] max-w-[1600px] items-end px-6 pb-12 sm:px-10 sm:pb-16 lg:min-h-[min(850px,calc(100svh-122px))] lg:px-16 lg:pb-20">
          <div className="max-w-2xl">
            <Eyebrow>Discover the MIDAS world</Eyebrow>
            <h1 className="mt-5 max-w-[10ch] font-serif text-[clamp(3.4rem,8vw,7.5rem)] leading-[.94] tracking-[-.045em]">A life, well considered.</h1>
            <p className="mt-6 max-w-md text-[13px] leading-6 text-white/85 sm:text-sm">Personal style. Thoughtful details. New perspectives on the everyday.</p>
            <Link href="/category/new-arrivals" className="mt-8 inline-flex items-center gap-5 border-b border-white/80 pb-2 text-[10px] font-medium uppercase tracking-[.19em] transition-opacity hover:opacity-65">Explore the collection <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <span className="absolute bottom-5 right-6 text-[9px] uppercase tracking-[.18em] text-white/70 sm:right-10">01 — The new season</span>
      </section>

      <section className="midas-section-ivory px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-8 flex items-end justify-between gap-4 sm:mb-11">
            <div><Eyebrow>Find your point of view</Eyebrow><h2 className="mt-3 font-serif text-3xl leading-tight text-[#171715] sm:text-5xl">Shop by edit</h2></div>
            <Link href="/category/new-arrivals" className="hidden border-b border-black/50 pb-1 text-[9px] uppercase tracking-[.16em] sm:inline-block">View everything ↗</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-6">
            {edits.map((edit) => <Link key={edit.name} href={edit.href} className="group">
              <div className="midas-image-card relative aspect-[4/5] overflow-hidden bg-[#FAF8F5]">
                <Image src={edit.image} alt={edit.name} fill sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]" />
              </div>
              <div className="flex items-center justify-between border-b border-[#dedbd5] py-3"><span className="text-[12px] tracking-wide text-[#222]">{edit.name}</span><span className="text-sm transition-transform duration-200 group-hover:translate-x-1">→</span></div>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="midas-section-beige">
        <div className="grid lg:min-h-[650px] lg:grid-cols-[1.2fr_0.8fr]">
          <Link href="/category/season-edit" className="group relative block min-h-[390px] overflow-hidden sm:min-h-[560px] lg:min-h-[650px]">
            <Image src="/home/holiday/season-band.jpg" alt="The MIDAS seasonal collection" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
          </Link>
          <div className="flex flex-col items-start justify-center px-7 py-14 sm:px-12 lg:px-16">
            <Eyebrow>The collection story</Eyebrow>
            <h2 className="mt-5 max-w-[10ch] font-serif text-4xl leading-[1.05] text-[#171715] sm:text-6xl">The art of everyday.</h2>
            <p className="mt-6 max-w-sm text-[13px] leading-7 text-[#66615a]">A considered collection of pieces, textures and details made to move with you. Discover the edit and make it your own.</p>
            <Link href="/category/season-edit" className="mt-8 border-b border-black/60 pb-2 text-[10px] uppercase tracking-[.18em]">Discover the story ↗</Link>
          </div>
        </div>
      </section>

      <section className="midas-section-cream py-16 sm:py-24">
        <ProductCarousel title="The latest collection" eyebrow="Just arrived" viewAllHref="/category/new-arrivals" viewAllLabel="View all new arrivals" />
      </section>

      <section className="midas-section-ivory border-y border-[#e8dfd2] px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1320px]">
          <div className="mx-auto mb-10 max-w-xl text-center sm:mb-14"><Eyebrow>The MIDAS point of view</Eyebrow><h2 className="mt-4 font-serif text-3xl text-[#171715] sm:text-5xl">Less, but more considered.</h2></div>
          <div className="grid gap-9 text-center sm:grid-cols-3 sm:gap-8">
            <div className="border-t border-[#d9d5cd] pt-5"><p className="text-[10px] uppercase tracking-[.2em] text-[#8a7656]">01</p><h3 className="mt-3 font-serif text-2xl text-[#171715]">A thoughtful edit</h3><p className="mx-auto mt-3 max-w-xs text-[12px] leading-6 text-[#706b63]">Discover pieces across fashion, beauty and lifestyle in one considered space.</p></div>
            <div className="border-t border-[#d9d5cd] pt-5"><p className="text-[10px] uppercase tracking-[.2em] text-[#8a7656]">02</p><h3 className="mt-3 font-serif text-2xl text-[#171715]">Personal expression</h3><p className="mx-auto mt-3 max-w-xs text-[12px] leading-6 text-[#706b63]">Find details that reflect your taste, your routines and your way of living.</p></div>
            <div className="border-t border-[#d9d5cd] pt-5"><p className="text-[10px] uppercase tracking-[.2em] text-[#8a7656]">03</p><h3 className="mt-3 font-serif text-2xl text-[#171715]">Always discovering</h3><p className="mx-auto mt-3 max-w-xs text-[12px] leading-6 text-[#706b63]">Explore new arrivals, fresh edits and inspiration for the everyday.</p></div>
          </div>
        </div>
      </section>

      <section className="midas-section-cream grid lg:grid-cols-2">
        <div className="relative min-h-[380px] sm:min-h-[540px]"><Image src="/home/holiday/tile-editorial-womens.jpg" alt="A moment from the MIDAS editorial" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" /></div>
        <div className="flex flex-col items-start justify-center px-7 py-14 sm:px-14 lg:px-20">
          <Eyebrow>Notes on personal style</Eyebrow>
          <h2 className="mt-5 max-w-[11ch] font-serif text-4xl leading-[1.05] text-[#171715] sm:text-6xl">The details make the day.</h2>
          <p className="mt-6 max-w-md text-[13px] leading-7 text-[#6e6961]">A little inspiration for the way you dress, the things you choose and the spaces you make your own.</p>
          <Link href="/category/season-edit" className="mt-8 border-b border-black/60 pb-2 text-[10px] uppercase tracking-[.18em]">Read the edit ↗</Link>
        </div>
      </section>

      <section className="midas-section-beige px-4 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1500px]">
          <div className="mb-8 flex items-end justify-between"><div><Eyebrow>The visual edit</Eyebrow><h2 className="mt-3 font-serif text-3xl text-[#171715] sm:text-5xl">A world of inspiration.</h2></div><span className="text-[9px] uppercase tracking-[.16em] text-[#706b63]">Discover the collection</span></div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            {["/home/holiday/tile-womens.jpg","/home/holiday/tile-mens.jpg","/home/holiday/tile-shoes.jpg","/home/holiday/tile-shoulder-bags.jpg"].map((src, index) => <div key={src} className="midas-image-card relative aspect-[4/5] overflow-hidden bg-[#FAF8F5]"><Image src={src} alt={["MIDAS style inspiration","MIDAS menswear edit","MIDAS footwear edit","MIDAS accessories edit"][index]} fill sizes="(min-width: 640px) 25vw, 50vw" className="object-cover" /></div>)}
          </div>
        </div>
      </section>
    </div>
  );
}
