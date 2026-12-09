"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import CatalogPhoto from "./CatalogPhoto";
import Price from "@/components/currency/Price";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/money";
import { Check } from "lucide-react";

import { WishlistToggle } from "@/components/layout/WishlistButton";

export interface ProductCardData {
  id: string;
  name: string;
  price: number;
  priceLabel: string;
  image: string;
  /** Full image list — when a second image exists it is revealed on hover. */
  images?: string[];
  compareAtPriceLabel?: string | null;
  isNew?: boolean;
  category?: string;
  subcategory?: string | null;
  description?: string | null;
  currency?: string | null;
  inventory?: number;
  colors?: { name: string; image?: string }[];
}

interface ProductCardProps extends ProductCardData {
  /** Eager-load the image (for above-the-fold carousel items). */
  priority?: boolean;
  collectionCard?: boolean;
  /** Render only the lead image in dense product rails to reduce mobile image work. */
  singleImage?: boolean;
  /** Hide the quick-add affordance (e.g. inside search results). */
  compact?: boolean;
  /** Force the sold-out state (when inventory is known server-side). */
  soldOut?: boolean;
}

/**
 * Storefront product card: 3:4 editorial image, hover second-image reveal,
 * quiet "New" tag, desktop-only quick add (existing cart flow), and
 * sale pricing in the reference's red treatment.
 */
export default function ProductCard({
  id,
  name,
  price,
  priceLabel,
  image,
  images,
  compareAtPriceLabel,
  isNew,
  category,
  colors = [],
  currency,
  soldOut = false,
  priority = false,
  compact = false,
  collectionCard = false,
  singleImage = false,
}: ProductCardProps) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const slides = singleImage
    ? (image ? [image] : [])
    : Array.from(new Set([image, ...(images ?? [])].filter(Boolean)));
  const track = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(0);

  const unavailable = soldOut;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (unavailable) return;
    addToCart({
      id,
      productId: id,
      name,
      price,
      priceLabel: priceLabel || formatPrice(price),
      image,
      category,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  const onSale = Boolean(compareAtPriceLabel);

  return (
    <div className="midas-product-card group relative flex min-w-0 flex-col" data-collection-card={collectionCard || undefined}>
      {/* Image */}
      <div className="relative">
        <div ref={track} className="card-track" aria-label={name + " images"}
          onScroll={(event) => {
            const node = event.currentTarget;
            setPosition(Math.round(node.scrollLeft / node.clientWidth));
          }}>
          {(slides.length ? slides : [""]).map((src, index) => (
            <Link href={`/product/${id}`} key={src} aria-label={name} tabIndex={index === position ? 0 : -1}
              className="relative block aspect-[3/4] w-full shrink-0 snap-start overflow-hidden rounded-[2px] bg-[#FAF8F5]">
              <CatalogPhoto src={src} alternatives={slides} alt={name} sizes="(max-width: 767px) 50vw, 25vw" priority={priority && index === 0} />
            </Link>
          ))}
        </div>
        {slides.length > 1 && <div className="flex justify-center" aria-label="Choose product image">
          {slides.map((src, index) => (
            <button type="button" key={src} aria-label={`Show image ${index + 1} of ${name}`} aria-pressed={position === index}
              className="flex h-6 w-7 items-center" onClick={() => track.current?.scrollTo({ left: index * track.current.clientWidth })}>
              <span className={position === index ? "h-0.5 w-full bg-black" : "h-0.5 w-full bg-black/20"} />
            </button>
          ))}
        </div>}
        <div className="card-badges">
        {unavailable ? (
          <span className="absolute left-3 top-3 bg-[#F7F3ED]/95 px-2.5 py-1.5 text-[8px] font-medium uppercase tracking-[0.16em] text-[#29251f]">
            Sold Out
          </span>
        ) : (
          <>
            {isNew && (
              <span className="absolute top-3 left-3 rounded-full bg-white/95 px-3 py-1.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-ink shadow-sm">
                New
              </span>
            )}
            {onSale && (
              <span className="absolute left-3 top-10 bg-[#B08D57] px-2.5 py-1.5 text-[8px] font-medium uppercase tracking-[0.16em] text-white">
                Sale
              </span>
            )}
          </>
        )}

        </div>

        {/* Quick add — desktop hover only */}
        {!compact && (
          <div className="absolute bottom-3 left-3 right-3 hidden lg:block opacity-0 translate-y-2 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-y-0">
            <button
              type="button"
              onClick={handleQuickAdd}
              disabled={unavailable}
              className="w-full border border-[#1A1A1A] bg-[#1A1A1A] py-3 text-[9px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#B08D57] hover:border-[#B08D57] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {added ? (
                <span className="inline-flex items-center gap-2">
                  <Check size={13} /> Added to Bag
                </span>
              ) : unavailable ? (
                "Sold Out"
              ) : (
                "Quick Add"
              )}
            </button>
          </div>
        )}
      </div>

      <div className="card-caption px-0.5 pt-3 text-left text-sm leading-snug">
        <h3><Link title={name} href={`/product/${id}`}>{name}</Link></h3>
        {colors.length > 0 && <ul className="mt-2 flex justify-center gap-1" aria-label="Available colors">
          {colors.map((color) => <li key={color.name} title={color.name} className="relative grid h-7 min-w-7 place-items-center overflow-hidden border border-hairline">
            {color.image ? <CatalogPhoto src={color.image} alt={color.name} sizes="28px" /> : color.name}
          </li>)}
        </ul>}
        <p className="mt-1 text-[12px] tracking-[0.02em] text-[#4b453d]">
          <Price amount={price} currency={currency} />
          {compareAtPriceLabel && <del className="text-muted"> {compareAtPriceLabel}</del>}
        </p>
        {collectionCard && <Link className="card-detail-link" href={`/product/${id}`} aria-label={`View details for ${name}`}>View details</Link>}
      </div>
      <WishlistToggle productId={id} productName={name} className="absolute right-2 top-2 z-10" />
    </div>
  );
}
