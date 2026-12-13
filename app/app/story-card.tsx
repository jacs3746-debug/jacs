"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";
import { priceLabel, type Listing } from "@/lib/listings";
import { useWishlist } from "@/lib/wishlist";

/**
 * Portrait card. Everything sits on the photo: the state chip at the top left, a save-to-wishlist heart at
 * the top right, and at the bottom the rating and the title over a dark gradient. The price is a slanted tag
 * (dark, white edge, like a sticker) that sits right on the bottom edge of the card, half on the photo and
 * half off it. The tag straightens on hover.
 *
 * The heart is a sibling of the link, not inside it (a button inside a link is invalid and would navigate).
 * Icon only (no circle), like Airbnb: white outline over a soft dark fill, solid blue when saved. Shared with /app/wishlist.
 *
 * All text is font-medium. Phone cards are narrow (about 170px), so text starts small there (13px title,
 * 11px tag and rating, 10px chips) and steps up from the sm breakpoint.
 */
export default function StoryCard({ item, priority = false }: { item: Listing; priority?: boolean }) {
  const { has, toggle } = useWishlist();
  const saved = has(item.id);

  return (
    <article className="relative pb-4">
      <Link
        href={`/app/${item.kind}/${item.id}`}
        className="group relative block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1F6FD]"
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#DCEBFF]">
          <Image
            src={item.image}
            alt=""
            fill
            priority={priority}
            sizes="(max-width: 640px) 45vw, (max-width: 1280px) 25vw, 220px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />

          <span className="absolute left-1.5 top-1.5 max-w-[calc(100%-3rem)] truncate rounded-full bg-[#C8F54A] px-2 py-[5px] text-[10px] font-medium leading-none text-[#0D121B] sm:left-2 sm:top-2 sm:px-2.5 sm:py-1 sm:text-[11px]">
            {item.city}
          </span>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D121B]/90 via-[#0D121B]/55 to-transparent px-2.5 pb-5 pt-12 sm:px-3 sm:pb-6 sm:pt-16">
            <p
              className="mb-1 text-[11px] font-medium leading-none text-[#C8F54A] sm:text-[12px]"
              aria-label={`Rated ${item.rating.toFixed(1)} out of 5`}
            >
              ★ {item.rating.toFixed(1)}
            </p>
            <p className="line-clamp-1 text-[13px] font-medium leading-tight tracking-[-0.01em] text-white sm:text-[15px] lg:text-base">
              {item.title}
            </p>
          </div>
        </div>

        {/* the price: a slanted tag sitting on the bottom edge of the card (outside the photo's clip) */}
        <span className="absolute bottom-0 left-1/2 inline-flex max-w-[calc(100%-1rem)] -translate-x-1/2 translate-y-1/2 -rotate-3 items-center rounded-full bg-[#0D121B] px-2.5 py-1.5 text-[11px] font-medium leading-none text-white ring-2 ring-white transition-transform duration-300 group-hover:rotate-0 sm:px-3 sm:text-[12px]">
          <span className="truncate">{priceLabel(item)}</span>
        </span>
      </Link>

      <button
        type="button"
        onClick={() => toggle(item.id)}
        aria-pressed={saved}
        aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`}
        className="absolute right-1.5 top-1.5 z-10 flex h-5 w-[22px] items-center justify-center rounded-full outline-none transition-transform duration-200 hover:scale-110 focus-visible:ring-2 focus-visible:ring-white active:scale-90 sm:right-2 sm:top-2 sm:h-[19px] sm:w-6"
      >
        {/* just the icon, like Airbnb: white outline over a soft dark fill, solid blue once saved.
            The button is exactly as tall as the state chip, so the two sit on the same line. */}
        <Heart
          className={`size-[22px] shrink-0 stroke-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-[fill,transform] duration-200 sm:size-6 ${
            saved ? "fill-[#0A6CF0]" : "fill-[#0D121B]/50"
          }`}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>
    </article>
  );
}