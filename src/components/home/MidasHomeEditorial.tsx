import Image from "next/image";
import Link from "next/link";

const departments = [
  { name: "Women's Fashion", href: "/category/women", image: "/home/holiday/tile-editorial-womens.jpg" },
  { name: "Men's Fashion", href: "/category/men", image: "/home/holiday/tile-womens.jpg" },
  { name: "Shoes", href: "/category/shoes", image: "/home/holiday/tile-shoes.jpg" },
  { name: "Bags", href: "/category/women-bags", image: "/home/holiday/tile-shoulder-bags.jpg" },
  { name: "Wigs & Hair", href: "/category/hair", image: "/home/holiday/tile-editorial-womens.jpg" },
  { name: "Beauty", href: "/category/beauty", image: "/home/holiday/tile-gifts.jpg" },
  { name: "Skincare", href: "/category/skincare", image: "/home/holiday/tile-gifts.jpg" },
  { name: "Fragrance", href: "/category/perfumes", image: "/home/holiday/tile-wallets.jpg" },
  { name: "Watches", href: "/category/watches", image: "/home/holiday/tile-wallets.jpg" },
  { name: "Jewellery", href: "/category/jewellery", image: "/home/holiday/tile-gifts.jpg" },
  { name: "Accessories", href: "/category/accessories", image: "/home/holiday/tile-shoulder-bags.jpg" },
  { name: "Lifestyle", href: "/category/lifestyle", image: "/home/holiday/packshot-bowling.jpg" },
];

const campaigns = [
  { eyebrow: "The wardrobe edit", title: "Considered style, every day", href: "/category/women", image: "/home/holiday/tile-editorial-womens.jpg" },
  { eyebrow: "The finishing touch", title: "Bags made to go places", href: "/category/women-bags", image: "/home/holiday/tile-shoulder-bags.jpg" },
  { eyebrow: "Step into something new", title: "Find your next pair", href: "/category/shoes", image: "/home/holiday/tile-shoes.jpg" },
];

function SectionHeading({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return <div className="mb-7 flex flex-col gap-2 sm:mb-9"><span className="text-[10px] font-semibold uppercase tracking-[.22em] text-[#92733f]">{eyebrow}</span><h2 className="font-display text-3xl leading-tight text-[#191713] sm:text-4xl">{title}</h2>{copy ? <p className="max-w-xl text-sm leading-6 text-[#777168]">{copy}</p> : null}</div>;
}

export default function MidasHomeEditorial() {
  return (
    <>
      <section className="bg-[#171612] text-white">
        <div className="grid min-h-[560px] lg:grid-cols-[1.65fr_1fr]">
          <Link href="/category/new-arrivals" className="group relative flex min-h-[470px] items-end overflow-hidden sm:min-h-[560px]">
            <Image src="/home/holiday/hero-desktop.jpg" alt="Fashion editorial from the Midas collection" fill priority sizes="(min-width: 1024px) 65vw, 100vw" className="object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="relative z-10 max-w-2xl px-6 pb-12 sm:px-12 sm:pb-16 lg:px-16">
              <span className="text-[10px] font-semibold uppercase tracking-[.24em] text-[#e2c58b]">The Midas edit</span>
              <h1 className="mt-4 max-w-[11ch] font-display text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">Find your golden standard.</h1>
              <p className="mt-5 max-w-md text-sm leading-6 text-white/85 sm:text-base">Discover fashion, hair, beauty and everyday pieces selected for your own sense of style.</p>
              <span className="mt-7 inline-flex border-b border-[#e2c58b] pb-2 text-xs font-semibold uppercase tracking-[.16em] text-[#f1dfbd]">Explore new arrivals</span>
            </div>
          </Link>
          <div className="grid grid-cols-2 lg:grid-cols-1">
            <Link href="/category/hair" className="relative min-h-[220px] overflow-hidden sm:min-h-[270px] lg:min-h-0">
              <Image src="/home/holiday/tile-editorial-womens.jpg" alt="Editorial style inspiration" fill sizes="(min-width: 1024px) 35vw, 50vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
              <div className="absolute bottom-5 left-5 right-4 text-white sm:bottom-7 sm:left-7"><span className="text-[9px] uppercase tracking-[.2em] text-[#e2c58b]">The Hair Edit</span><h2 className="mt-2 font-display text-2xl sm:text-3xl">Your look, your texture</h2><span className="mt-3 inline-block text-xs underline underline-offset-4">Explore hair</span></div>
            </Link>
            <Link href="/category/accessories" className="relative min-h-[220px] overflow-hidden border-l border-[#171612] sm:min-h-[270px] lg:border-l-0 lg:border-t">
              <Image src="/home/holiday/tile-wallets.jpg" alt="Leather accessories editorial" fill sizes="(min-width: 1024px) 35vw, 50vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 to-transparent" />
              <div className="absolute bottom-5 left-5 right-4 text-white sm:bottom-7 sm:left-7"><span className="text-[9px] uppercase tracking-[.2em] text-[#e2c58b]">Finishing details</span><h2 className="mt-2 font-display text-2xl sm:text-3xl">The little things</h2><span className="mt-3 inline-block text-xs underline underline-offset-4">Shop accessories</span></div>
            </Link>
          </div>
        </div>
      </section>

      <section className="border-b border-[#e8e2d8] bg-[#f8f6f1]">
        <div className="mx-auto grid max-w-[1500px] grid-cols-2 gap-y-4 px-5 py-6 text-center sm:grid-cols-4 sm:px-8">
          {["A considered edit", "Discover new finds", "Shop across categories", "Made for your style"].map((item) => <p key={item} className="text-[9px] font-semibold uppercase tracking-[.13em] text-[#625c52] sm:text-[10px]">{item}</p>)}
        </div>
      </section>

      <section className="bg-[#fbfaf7] px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1500px]">
          <SectionHeading eyebrow="Curated for you" title="The Midas edit" copy="A considered mix of new-season looks, everyday essentials and finishing touches." />
          <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
            {campaigns.map((item) => <Link key={item.title} href={item.href} className="group">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#eee9df]">
                <Image src={item.image} alt={item.title} fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover" />
              </div>
              <p className="mt-4 text-[9px] font-semibold uppercase tracking-[.18em] text-[#92733f]">{item.eyebrow}</p>
              <h3 className="mt-1 font-display text-2xl text-[#191713]">{item.title}</h3>
              <span className="mt-2 inline-block text-xs underline underline-offset-4">Discover the edit</span>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="bg-[#f1eee7] px-5 py-14 sm:px-8 sm:py-20">
        <div className="mx-auto max-w-[1500px]">
          <SectionHeading eyebrow="Explore Midas" title="Shop by category" copy="Explore every department, from wardrobe staples to beauty and lifestyle." />
          <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-6">
            {departments.map((item) => <Link key={item.name} href={item.href} className="group">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#e5dfd4]">
                <Image src={item.image} alt={item.name} fill sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw" className="object-cover" />
              </div>
              <div className="flex items-center justify-between border-b border-[#d8d1c5] py-3"><span className="text-xs font-semibold text-[#24211c]">{item.name}</span><span aria-hidden="true" className="text-sm text-[#92733f]">↗</span></div>
            </Link>)}
          </div>
        </div>
      </section>
    </>
  );
}
