"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import StoryCard from "./story-card";
import type { Listing } from "./listings";

const arrow =
  "grid size-8 place-items-center rounded-full bg-[#E6EEFB] cursor-pointer text-[#0D121B] outline-none transition-[opacity,transform] hover:scale-105 focus-visible:ring-2 focus-visible:ring-[#0A6CF0] disabled:pointer-events-none disabled:opacity-35";

/**
 * A titled, horizontally scrolling row of cards with left / right arrows.
 *
 * Airbnb spacing: 12px between cards, 16px between the heading row and the cards, and 40px between
 * rails (that part lives in page.tsx: space-y-10).
 *
 * Card width = how many cards fit on screen:
 *   phones  2.05 cards (the next one peeks in so people know to swipe)
 *   sm 3, md 4, lg 5
 * For N cards: w = (100% - (N-1) * gap) / N, and the gap is 12px (0.75rem) everywhere.
 * The "All listings" grid in explorer.tsx uses the same 12px gap, so its cards are the same width.
 *
 * Pass `href` to show the small round arrow button next to the title (like Airbnb's "see all").
 */
export default function Rail({ title, href, items }: { title: string; href?: string; hint?: string; items: Listing[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update, items.length]);

  const scroll = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  if (!items.length) return null;
  return (
    <section aria-label={title}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <h2 className="truncate text-xl font-semibold tracking-[-0.02em] sm:text-[22px]">{title}</h2>
          {href ? (
            <Link
              href={href}
              aria-label={`See all: ${title}`}
              className="grid size-7 shrink-0 place-items-center rounded-full bg-[#E6EEFB] text-[#0D121B] outline-none transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
            >
              <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          ) : null}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => scroll(-1)} disabled={!canPrev} aria-label={`Scroll ${title} left`} className={arrow}>
            <ChevronLeft className="size-5" strokeWidth={2} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scroll(1)} disabled={!canNext} aria-label={`Scroll ${title} right`} className={arrow}>
            <ChevronRight className="size-5" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      </div>
      <ul
        ref={ref}
        className="-mx-3 flex snap-x snap-mandatory scroll-px-3 gap-3 overflow-x-auto px-3 pb-1 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:-mx-10 lg:scroll-px-10 lg:px-10 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((l, i) => (
          <li
            key={l.id}
            className="w-[calc((100%-0.8rem)/2.05)] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/3)] md:w-[calc((100%-2.25rem)/4)] lg:w-[calc((100%-3rem)/5)]"
          >
            <StoryCard item={l} priority={i < 3} />
          </li>
        ))}
      </ul>
    </section>
  );
}