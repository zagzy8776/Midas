import React from "react";
import Link from "next/link";
import Image from "next/image";

/**
 * "SHOP BY CATEGORY" — the reference's four-tile band, in its order and wording:
 * New Arrivals, Shoulder Bags, Wallets & Wristlets, Women's.
 *
 * Photographs are the holiday set derived into `public/home/holiday` by
 * `scripts/derive-holiday-images.mjs`; each is a 3:4 crop, so the 3:4 tile shows
 * it edge to edge with no letterboxing.
 *
 * Careful with the file names on the leather-goods tile. `tile-wallets.jpg` is
 * *not* a wallet — the source it was cut from shows a cognac top-handle bag on a
 * marble plinth, so the name is inverted against the picture, and that file is
 * in use above as a bag still by `HomeProductShowcase`. The only frame in the
 * derived set that contains leather small goods is `tile-gifts.jpg` (a gifting
 * flat lay with a leather envelope card case and keyring), so it is the closest
 * honest stand-in for this label until a real wallet/wristlet still is supplied.
 * Its `alt` describes what is actually in the frame rather than the tile label.
 */
const CATEGORIES = [
  {
    label: "New Arrivals",
    href: "/category/new-arrivals",
    image: "/home/holiday/tile-editorial-womens.jpg",
    alt: "A woman walking in a chocolate coat with a shoulder bag",
  },
  {
    label: "Bags",
    href: "/category/women-bags",
    image: "/home/holiday/tile-shoulder-bags.jpg",
    alt: "A black leather hobo shoulder bag hanging against a plaster wall",
  },
  {
    label: "Accessories",
    href: "/category/women-leather-goods",
    image: "/home/holiday/tile-gifts.jpg",
    alt: "A flat lay of wrapped gift boxes, a wax-sealed envelope, a leather card case and a keyring",
  },
  {
    label: "Women's",
    href: "/category/women",
    image: "/home/holiday/tile-womens.jpg",
    alt: "A woman in a camel coat carrying a leather shoulder bag",
  },
];

/**
 * "SHOP BY CATEGORY" — a full-bleed, borderless tile band on the shared sheet.
 *
 * Same rules as the product band above it: edge-to-edge grid with no gutter, no
 * plate, no border and no shadow, so each photograph butts straight against its
 * neighbour and the section reads as one continuous surface. Labels sit on the
 * ground itself, never on a white plate.
 */
export default function CategoryStrip() {
  return (
    <section className="bg-white px-3 pb-10 sm:px-6" aria-label="Shop by category">
      <h2 className="mx-auto max-w-[1500px] py-7 text-[17px] font-bold tracking-tight text-ink sm:text-xl">
        Shop by category
      </h2>

      <ul className="mx-auto grid max-w-[1500px] grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {CATEGORIES.map((category) => (
          <li key={category.label}>
            <Link href={category.href} className="group block overflow-hidden rounded-2xl bg-canvas">
              <span className="relative block aspect-[3/4] w-full overflow-hidden">
                <Image
                  src={category.image}
                  alt={category.alt}
                  fill
                  sizes="(max-width: 1023px) 50vw, 25vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </span>
              <span className="block px-4 py-3.5 text-[13px] font-semibold text-ink sm:text-[14px]">
                {category.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
