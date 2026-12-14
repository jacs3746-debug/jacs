"use client";

import { useMemo } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/app/components/button"; // adjust to wherever your Button lives
import { useWishlist } from "@/lib/wishlist";
import EmptyState from "../empty-state";
import Rail from "../rail";
import type { Listing } from "../listings";
import { HeartIcon } from "../heart";

const dayFmt = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" });

/**
 * Same rails as the home page (no discover bar). One rail per day you saved things:
 * the rail title is the date, newest day first, and the newest save first inside each rail.
 * The heart on a card removes it, and it disappears from its rail.
 */
export default function WishlistView({ all }: { all: Listing[] }) {
  const { entries, ready } = useWishlist();

  const groups = useMemo(() => {
    const byId = new Map(all.map((l) => [String(l.id), l]));
    const days = new Map<string, { label: string; items: Listing[] }>();
    for (const e of [...entries].sort((a, b) => b.at - a.at)) {
      const listing = byId.get(e.id);
      if (!listing) continue;
      const d = new Date(e.at);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const g = days.get(key) ?? { label: dayFmt.format(d), items: [] };
      g.items.push(listing);
      days.set(key, g);
    }
    return Array.from(days.entries()).map(([key, g]) => ({ key, ...g }));
  }, [all, entries]);

  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="pt-1 lg:pt-4">
      <header className="flex items-center justify-between gap-4 pb-8 lg:pb-10">
        <div className="min-w-0 max-w-[40rem]">
          <h1 className="text-balance text-[30px] font-bold leading-[1.05] tracking-[-0.05em] lg:text-4xl lg:leading-[1.02] xl:text-[3rem]">
            Your wishlist<span className="text-[#0A6CF0]">.</span>
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-snug text-[#0D121B]/60 lg:mt-4 lg:text-base xl:text-lg">
            {ready && total
              ? `${total} saved ${total === 1 ? "listing" : "listings"}, grouped by the day you saved them.`
              : "The bouncers, cars and apartments you saved for later."}
          </p>
        </div>

        {/* a big tilted heart, top right (decoration only) */}
        <div className="pointer-events-none relative mr-1 shrink-0 select-none lg:mr-6 xl:mr-10" aria-hidden="true">
          <HeartIcon className="absolute -left-5 top-3 size-16 -rotate-[18deg]  sm:size-20 lg:-left-8 lg:top-6 lg:size-24" />
          <HeartIcon
            className="relative size-24 rotate-[14deg]  drop-shadow-[0_2px_4px_rgba(13,18,27,0.2)] sm:size-32 lg:size-40 xl:size-48"
            
          />
        </div>
      </header>

      {!ready ? null : groups.length ? (
        <div className="space-y-10">
          {groups.map((g) => (
            <Rail key={g.key} title={`Added on ${g.label}`} items={g.items} />
          ))}
        </div>
      ) : (
        <EmptyState icon={Heart} title="Your wishlist is empty" text="Tap the heart on any bouncer, car or apartment to save it here and come back to it later.">
          <Button href="/app">Start exploring</Button>
        </EmptyState>
      )}
    </div>
  );
}