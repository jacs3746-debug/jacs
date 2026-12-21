"use client";

import Image from "next/image";
import { Heart, Star, X } from "lucide-react";
import { Button } from "./button";
import { useWishlist } from "@/lib/wishlist";

export type MapCardItem = {
  id: string;
  img: string;
  title: string;
  city: string;
  area: string;
  rating: number;
  price: string;
  href: string;
};

const round =
  "flex size-7 items-center justify-center rounded-full border border-white/30 bg-white/15 text-white backdrop-blur-md transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-white active:scale-90";

export default function MapCard({ item, onClose }: { item: MapCardItem; onClose: () => void }) {
  const { has, toggle } = useWishlist();
  const saved = has(item.id);

  return (
    <article className="rounded-[1.25rem] bg-white p-1 shadow-[0_24px_50px_-18px_rgba(6,40,112,0.7)]">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#0D121B]">
        <Image src={item.img} alt="" fill sizes="190px" className="object-cover" />

        {/* soft blur, then the dark fade, behind the text */}
        <div className="absolute inset-x-0 bottom-0 h-3/5 backdrop-blur-md [mask-image:linear-gradient(to_bottom,transparent,#000_55%)]" />
        <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#0D121B]/95 via-[#0D121B]/60 to-transparent" />

        <div className="absolute right-2 top-2 flex gap-1.5">
          <button type="button" onClick={() => toggle(item.id)} aria-pressed={saved} aria-label={saved ? `Remove ${item.title} from wishlist` : `Save ${item.title} to wishlist`} className={round}>
            <Heart className={`size-4 ${saved ? "fill-[#0A6CF0] stroke-white" : ""}`} aria-hidden="true" />
          </button>
          <button type="button" onClick={onClose} aria-label="Close" className={round}>
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-2.5 text-white">
          <h3 className="truncate text-sm font-semibold leading-tight">{item.title}</h3>
          <div className="mt-1 flex items-center justify-between gap-2 text-[11px] font-medium">
            <span className="truncate">{item.price}</span>
            <span className="flex shrink-0 items-center gap-1" aria-label={`Rated ${item.rating.toFixed(1)} out of 5`}>
              <Star className="size-3 fill-[#C8F54A] stroke-[#C8F54A]" aria-hidden="true" />
              {item.rating.toFixed(1)}
            </span>
          </div>
          <Button href={item.href} size="sm" className="mt-2 !h-8 !min-h-0 w-full justify-center !py-0 !text-xs">
            View details
          </Button>
        </div>
      </div>
    </article>
  );
}