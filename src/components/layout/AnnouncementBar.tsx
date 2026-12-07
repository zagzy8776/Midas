import Link from "next/link";

/**
 * Promo band — pure black, bold sans headline, two ruled links and a fine-print
 * line. Scrolls away with the page (the sticky header above it stays fixed).
 */
export default function AnnouncementBar() {
  return (
    <section className="bg-onyx-deep text-white" aria-label="Season promotion">
      <div className="mx-auto max-w-[1600px] px-4 pb-4 pt-6 text-center sm:pb-5 sm:pt-7">
        <h2 className="headline-serif-bold text-[29px] leading-[1.05] sm:text-[34px]">
          New Season Drop
        </h2>

        <p className="mt-3 text-[15px] font-semibold leading-snug sm:text-base">
          Up to 40% off select styles. Code: MIDAS40
        </p>

        <div className="mt-4 flex items-center justify-center gap-10 text-[15px] font-semibold sm:gap-14 sm:text-base">
          <Link href="/category/new-arrivals" className="link-rule">
            Shop New In
          </Link>
          <Link href="/category/sale" className="link-rule">
            Shop Sale
          </Link>
        </div>

        <p className="mt-5 text-[9px] font-medium uppercase leading-relaxed tracking-[0.09em] text-white/80 sm:text-[9.5px]">
          New styles added daily. Exclusions apply.{" "}
          <Link href="/terms" className="underline underline-offset-2 hover:text-white">
            Full T&amp;Cs here
          </Link>
        </p>
      </div>
    </section>
  );
}
