import Image from "next/image";
import Link from "next/link";
import { kindMeta, priceLabel, type Listing } from "@/lib/listings";

/**
 * Portrait card. Everything sits on the photo: two small chips on top, and at the
 * bottom the title, then price and rating on one line, over a dark gradient.
 */
export default function StoryCard({ item, priority = false }: { item: Listing; priority?: boolean }) {
  return (
    <article>
      <Link
        href={`/app/${item.kind}/${item.id}`}
        className="group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1F6FD]"
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#DCEBFF]">
          {/* <Image
            src={item.image}
            alt=""
            fill
            priority={priority}
            sizes="(max-width: 640px) 45vw, (max-width: 1280px) 25vw, 220px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          /> */}
          <span className="absolute left-2 top-2 rounded-full bg-[#C8F54A] px-2 py-0.5 text-[11px] font-semibold text-[#0D121B]">
            {kindMeta[item.kind].label}
          </span>
          <span className="absolute right-2 top-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-[#0D121B]">
            {item.city}
          </span>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D121B]/90 via-[#0D121B]/50 to-transparent px-3 pb-3 pt-14">
            <h3 className="line-clamp-2 text-[15px] font-semibold leading-tight tracking-[-0.01em] text-white">{item.title}</h3>
            <p className="mt-1 flex items-center gap-1 text-[13px] text-white/90">
              <span className="truncate">{priceLabel(item)}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0 " aria-label={`Rated ${item.rating.toFixed(1)} out of 5`}>
                ★ {item.rating.toFixed(1)}
              </span>
            </p>
          </div>
        </div>
      </Link>
    </article>
  );
}