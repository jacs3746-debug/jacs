"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, RotateCcw } from "lucide-react";
import StoryCard from "./story-card";
import { kindMeta, naira, type City, type Kind, type Listing } from "./listings";

type Sort = "recommended" | "price-asc" | "price-desc" | "rating" | "newest";

const sorts: { key: Sort; label: string }[] = [
  { key: "recommended", label: "Recommended" },
  { key: "price-asc", label: "Price: low to high" },
  { key: "price-desc", label: "Price: high to low" },
  { key: "rating", label: "Top rated" },
  { key: "newest", label: "Newest" },
];

const cities: ("All" | City)[] = ["All", "Abuja", "Lagos"];
const sizes = [4, 5, 6];

const pill = (on: boolean) =>
  `shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0] ${
    on ? "bg-[#0A6CF0] text-white" : "bg-white text-[#0D121B]/70 hover:text-[#0D121B]"
  }`;

const field =
  "rounded-full bg-white px-3.5 py-2 text-[13px] text-[#0D121B] outline-none placeholder:text-[#0D121B]/45 focus-visible:ring-2 focus-visible:ring-[#0A6CF0]";

const cityFrom = (v: string | null): "All" | City => cities.find((c) => c.toLowerCase() === (v ?? "").toLowerCase()) ?? "All";

const toNum = (s: string) => {
  const n = Number(s.replace(/[^\d]/g, ""));
  return s.trim() === "" || Number.isNaN(n) ? null : n;
};

/**
 * Search, service, city, price range and sort, then a grid.
 * Pass `kind` to lock it to one service. Without it a service tab row is shown,
 * and price filtering is off until one service is picked (the units differ).
 */
export default function Explorer({ items, kind, title = "All listings" }: { items: Listing[]; kind?: Kind; title?: string }) {
  const [tab, setTab] = useState<"all" | Kind>(kind ?? "all");
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [city, setCity] = useState<"All" | City>(cityFrom(sp.get("city")));
  useEffect(() => {
    setQ(sp.get("q") ?? "");
    setCity(cityFrom(sp.get("city")));
  }, [sp]);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [sort, setSort] = useState<Sort>("recommended");
  const [cols, setCols] = useState(5);

  const activeKind = kind ?? (tab === "all" ? null : tab);
  const priceOn = activeKind !== null;

  const pool = useMemo(() => items.filter((l) => !activeKind || l.kind === activeKind), [items, activeKind]);
  const lo = toNum(min);
  const hi = toNum(max);

  const shown = useMemo(() => {
    const out = pool.filter((l) => {
      if (city !== "All" && l.city !== city) return false;
      if (priceOn && lo !== null && l.price < lo) return false;
      if (priceOn && hi !== null && l.price > hi) return false;
      return `${l.title} ${l.city} ${l.partner}`.toLowerCase().includes(q.toLowerCase());
    });
    const by: Record<Sort, (a: Listing, b: Listing) => number> = {
      recommended: (a, b) => b.uses - a.uses,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      newest: (a, b) => a.daysAgo - b.daysAgo,
    };
    return out.sort(by[sort]);
  }, [pool, city, priceOn, lo, hi, q, sort]);

  const prices = pool.map((l) => l.price);
  const dirty = q || city !== "All" || min || max || sort !== "recommended";
  const reset = () => {
    setQ("");
    setCity("All");
    setMin("");
    setMax("");
    setSort("recommended");
  };

  return (
    <section id="explore" aria-label={title} className="scroll-mt-24">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-medium font-[600] tracking-[-0.03em]">{title}</h2>
        <p className="text-xs text-[#0D121B]/60">{shown.length} found</p>
      </div>

      {/* filters */}
      <div className="mt-3 space-y-3">
        {!kind && (
          <div className="-mx-3 flex gap-1.5 overflow-x-auto px-3 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Service">
            <button role="tab" aria-selected={tab === "all"} onClick={() => setTab("all")} className={pill(tab === "all")}>
              All
            </button>
            {(Object.keys(kindMeta) as Kind[]).map((k) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={pill(tab === k)}>
                {kindMeta[k].plural}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex min-w-[200px] flex-1 items-center gap-2 rounded-full bg-white px-3.5 py-2 focus-within:ring-2 focus-within:ring-[#0A6CF0] lg:max-w-xs lg:flex-none">
            <Search className="size-3.5 text-[#0D121B]/50" aria-hidden="true" />
            <span className="sr-only">Search</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, city or partner"
              className="w-full bg-transparent text-[13px] outline-none placeholder:text-[#0D121B]/45"
            />
          </label>

          <div className="flex gap-1.5" role="group" aria-label="City">
            {cities.map((c) => (
              <button key={c} aria-pressed={city === c} onClick={() => setCity(c)} className={pill(city === c)}>
                {c === "All" ? "Any city" : c}
              </button>
            ))}
          </div>

          <div className={`flex items-center gap-1.5 ${priceOn ? "" : "opacity-50"}`} role="group" aria-label="Price range">
            <input
              inputMode="numeric"
              value={min}
              onChange={(e) => setMin(e.target.value.replace(/[^\d]/g, ""))}
              disabled={!priceOn}
              placeholder={priceOn ? `Min ${naira(Math.min(...prices))}` : "Min price"}
              aria-label="Minimum price"
              className={`${field} w-32`}
            />
            <span className="text-xs text-[#0D121B]/45">to</span>
            <input
              inputMode="numeric"
              value={max}
              onChange={(e) => setMax(e.target.value.replace(/[^\d]/g, ""))}
              disabled={!priceOn}
              placeholder={priceOn ? `Max ${naira(Math.max(...prices))}` : "Max price"}
              aria-label="Maximum price"
              className={`${field} w-32`}
            />
          </div>

          <label className="flex items-center">
            <span className="sr-only">Sort by</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${field} pr-8`}>
              {sorts.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>

          {dirty ? (
            <button
              onClick={reset}
              className="flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium text-[#0A6CF0] outline-none hover:bg-white focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset
            </button>
          ) : null}

          <div className="ml-auto hidden items-center gap-0.5 rounded-full bg-white p-0.5 lg:flex" role="group" aria-label="Card size">
            {sizes.map((n) => (
              <button
                key={n}
                onClick={() => setCols(n)}
                aria-pressed={cols === n}
                aria-label={`${n} per row`}
                className={`flex h-7 w-9 items-center justify-center gap-[2px] rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0] ${
                  cols === n ? "bg-[#0A6CF0]" : "hover:bg-[#F1F6FD]"
                }`}
              >
                {Array.from({ length: n }).map((_, i) => (
                  <span key={i} className={`h-3.5 w-[2px] rounded-[1px] ${cols === n ? "bg-white" : "bg-[#0D121B]/40"}`} />
                ))}
              </button>
            ))}
          </div>
        </div>

        {!priceOn && (
          <p className="text-xs text-[#0D121B]/60">Pick a service to filter by price. Prices are per night, day, trip or year.</p>
        )}
      </div>

      {/* grid */}
      {shown.length ? (
        <div
          className="mt-5 grid grid-cols-2 gap-y-1 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:[grid-template-columns:repeat(var(--cols),minmax(0,1fr))]"
          style={{ ["--cols" as string]: cols }}
        >
          {shown.map((l, i) => (
            <StoryCard key={l.id} item={l} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="mt-12 text-center">
          <p className="text-sm font-medium">No listings match these filters.</p>
          <button onClick={reset} className="mt-2 text-sm font-medium text-[#0A6CF0] outline-none hover:underline focus-visible:ring-2 focus-visible:ring-[#0A6CF0]">
            Clear filters
          </button>
        </div>
      )}
    </section>
  );
}
