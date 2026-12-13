"use client";

import { useMemo, useState } from "react";
import { Heart, HeartOff } from "lucide-react";
import { Button } from "@/app/components/button"; // adjust to wherever your Button lives
import EmptyState from "../empty-state";
import StoryCard from "../story-card";
import { kindMeta, type Kind, type Listing } from "../listings";
import {HeartIcon} from "../heart";
type Tab = "all" | Kind;

export default function WishlistView({ initial }: { initial: Listing[] }) {
  const [items, setItems] = useState(initial);
  const [tab, setTab] = useState<Tab>("all");

  const kinds = useMemo(() => (Object.keys(kindMeta) as Kind[]).filter((k) => items.some((l) => l.kind === k)), [items]);
  const active: Tab = tab === "all" || kinds.includes(tab) ? tab : "all"; // a tab empties itself -> fall back to All
  const shown = items.filter((l) => active === "all" || l.kind === active);

  // TODO: also remove it on your server
  const remove = (id: Listing["id"]) => setItems((all) => all.filter((l) => l.id !== id));

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "all", label: "All", count: items.length },
    ...kinds.map((k) => ({ key: k as Tab, label: kindMeta[k].plural, count: items.filter((l) => l.kind === k).length })),
  ];

  return (
    <div className="pt-1 lg:pt-4">
      <header className="flex flex-col gap-6 pb-6 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div className="min-w-0 max-w-[40rem]">
          <h1 className="text-balance text-[30px] font-bold leading-[1.05] tracking-[-0.05em] lg:text-4xl lg:leading-[1.02] xl:text-[3rem]">
            Your wishlist<span className="text-[#0A6CF0]">.</span>
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-snug text-[#0D121B]/60 lg:mt-4 lg:text-base xl:text-lg">
            The bouncers, cars and apartments you saved for later, all in one place.
          </p>
        </div>

        <div className="w-full shrink-0 rounded-[20px] bg-[#0D121B] p-4 ring-1 ring-white/10 lg:mr-4 lg:w-[22rem] xl:mr-8">
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#C8F54A] text-[#0D121B]" aria-hidden="true">
              <Heart className="size-5" strokeWidth={2.2} fill="currentColor" />
            </span>
            <div className="min-w-0">
              <p className="text-base font-semibold tracking-[-0.02em] text-white">
                {items.length} saved {items.length === 1 ? "listing" : "listings"}
              </p>
              <p className="text-[13px] text-white/60">{items.length ? "Ready when you are." : "Tap the heart on any listing."}</p>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button href="/app" size="sm">
              Keep exploring
            </Button>
          </div>
        </div>
      </header>

      {[].length ? (
        <>
          <div className="rounded-[20px] bg-white p-1.5 ring-1 ring-[#0D121B]/10" role="tablist" aria-label="Service">
            <div className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {tabs.map((t) => {
                const on = active === t.key;
                return (
                  <button
                    key={t.key}
                    role="tab"
                    aria-selected={on}
                    onClick={() => setTab(t.key)}
                    className={`flex shrink-0 items-center justify-center gap-2 rounded-[14px] px-4 py-3 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0A6CF0] sm:flex-1 ${
                      on ? "bg-[#0D121B] text-white" : "text-[#0D121B]/65 hover:bg-[#F1F6FD] hover:text-[#0D121B]"
                    }`}
                  >
                    {t.label}
                    <span className={`rounded-full px-1.5 text-xs ${on ? "bg-white/15 text-white" : "bg-[#F1F6FD] text-[#0D121B]/55"}`}>{t.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {shown.map((l, i) => (
              <li key={l.id} className="flex flex-col gap-2">
                <StoryCard item={l} priority={i < 5} />
                <Button variant="outline" size="sm" leftIcon={<HeartOff aria-hidden="true" />} onClick={() => remove(l.id)} aria-label={`Remove ${l.title} from wishlist`}>
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <EmptyState icon={HeartIcon} title="Your wishlist is empty" text="Tap the heart on any bouncer, car or apartment to save it here and come back to it later.">
          <Button href="/app">Start exploring</Button>
        </EmptyState>
      )}
    </div>
  );
}
