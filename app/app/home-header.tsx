"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Search } from "lucide-react";
import DiscoverBar, {
  stateText,
  emptySearch,
  serviceText,
  usePresence,
  type Field,
  type SearchValue,
} from "./discover-bar";
import { MobileSearchPill, MobileSearchSheet, MobileServiceChips } from "./mobile-search";
import ServiceStickers from "./service-stickers";
import { kindMeta, type Kind } from "./listings";

/* Desktop: headline and tagline on the left, the service stickers standing behind the top-right edge of
   the bar, and the bar itself filling the full width. As you scroll, the headline, stickers and bar fade
   away and a compact search pill fades in at the top right and stays there. Click any part of it and the
   full bar grows out of that spot, with the page dimmed behind it. Same search state everywhere.

   Phones and tablets: the Airbnb pattern. A "Start your search" pill sticks to the top, service chips sit
   under it, and the pill opens a full search sheet (see mobile-search.tsx).

   Look: flat. No shadows on the bar, corner radius 20 (chips 14), and the lime button keeps its own
   thin shadow. */
const END = 150; // scroll distance (px) over which the big bar fades out
const FIXED_TOP = 16; // where the compact pill sits (px from viewport top)
const FIXED_RIGHT = 36; // px from viewport right (12px frame + 24px)

// phones and tablets start with the search pill, like Airbnb. Set this to true to put the headline above it.
const MOBILE_HEADLINE = false;

const HOME_HEADLINE = "Book trusted security, cars and apartments";
const HOME_SUBLINE = "Verified partner agencies across Nigeria, all in one search.";

/* The bar shows ONLY on these four pages: /app, /app/apartments, /app/cars, /app/bouncers.
   Every other page (/app/bookings, /app/profile, /app/messages, a single listing, checkout, anything new)
   hides it automatically. */
const SHOW_ON = ["apartments", "cars", "bouncers"];

/* The headline follows the route: /app gets the main pitch; the three service pages get their own
   name and blurb from kindMeta (listings.ts). */
function useHeroCopy() {
  const segments = (usePathname() ?? "/").split("/").filter(Boolean).map((x) => x.toLowerCase());
  const inApp = segments[0] === "app";
  const isHome = inApp && segments.length === 1;
  const isService = inApp && segments.length === 2 && SHOW_ON.includes(segments[1]);
  const hidden = !(isHome || isService);
  const kind = isService ? (Object.keys(kindMeta) as Kind[]).find((k) => k.toLowerCase() === segments[1]) : undefined;
  return kind
    ? { kind, hidden, headline: kindMeta[kind].plural, subline: kindMeta[kind].blurb }
    : { kind: null, hidden, headline: HOME_HEADLINE, subline: HOME_SUBLINE };
}

export default function HomeHeader() {
  const { kind: routeKind, hidden, headline: HEADLINE, subline: SUBLINE } = useHeroCopy();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const stickerRef = useRef<HTMLDivElement>(null);
  const compactRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState<SearchValue>(emptySearch); // one search, shared by every bar below
  /* entering a page picks its service everywhere: the stickers, the bar, the compact pill and the phone chips.
     Home clears it. The person can still change it afterwards, until they navigate again. */
  useEffect(() => {
    setSearch((s) => ({ ...s, service: routeKind ?? emptySearch.service }));
  }, [routeKind]);
  const [collapsed, setCollapsed] = useState(false);
  const [openD, setOpenD] = useState<Field | null>(null); // desktop expanded bar (and the field it opens on)
  const [openM, setOpenM] = useState(false); // phone sheet
  const [heroActive, setHeroActive] = useState(false); // a field of the big bar is open
  const lastField = useRef<Field>("service");
  if (openD) lastField.current = openD;

  const popD = usePresence(openD !== null && collapsed, 220);
  const dim = usePresence(openD !== null || heroActive, 220);

  const showCompact = collapsed && openD === null;

  /* scroll choreography: desktop only, and only when motion is welcome */
  useEffect(() => {
    const title = titleRef.current;
    const sub = subRef.current;
    const pill = pillRef.current;
    const stick = stickerRef.current;
    if (!title || !sub || !pill) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          start: 0,
          end: END,
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => setCollapsed(self.progress > 0.94),
        },
      });
      tl.to(title, { autoAlpha: 0, y: -24, duration: 0.4 }, 0);
      tl.to(sub, { autoAlpha: 0, y: -16, duration: 0.3 }, 0);
      if (stick) tl.to(stick, { autoAlpha: 0, y: -20, duration: 0.4 }, 0);
      tl.to(pill, { autoAlpha: 0, y: -14, scale: 0.97, transformOrigin: "50% 0%", duration: 0.35 }, 0.62);

      document.fonts?.ready.then(() => ScrollTrigger.refresh());
      return () => setCollapsed(false);
    });

    // reduced motion: no fades, but the compact pill still appears once you have scrolled
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: reduce)", () => {
      const st = ScrollTrigger.create({ start: END, end: "max", onToggle: (self) => setCollapsed(self.isActive) });
      return () => {
        st.kill();
        setCollapsed(false);
      };
    });

    return () => mm.revert();
  }, [hidden]);

  /* keep hidden things out of the tab order */
  useEffect(() => {
    pillRef.current?.toggleAttribute("inert", collapsed);
    if (!collapsed) setOpenD(null);
  }, [collapsed]);
  useEffect(() => {
    compactRef.current?.toggleAttribute("inert", !showCompact);
  }, [showCompact]);
  useEffect(() => {
    if (openD === null && !openM) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenD(null);
        setOpenM(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openD, openM]);

  const closeAll = () => {
    setOpenD(null);
    setOpenM(false);
  };

  // compact pill: navy. Picked parts are white, unset parts are faded.
  const seg =
    "h-full min-w-0 truncate rounded-xl px-4 text-sm font-medium outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white";

  if (hidden) return null; // not a browse page: no search bar, no floating pill

  return (
    <>
      {/* target for the sidebar "Search" link */}
      <span id="search" aria-hidden="true" className="block h-0" />

      {/* the dim layer behind any open search */}
      {dim.mounted ? (
        <div
          aria-hidden="true"
          onClick={closeAll}
          className={`fixed inset-0 z-20 bg-[#0D121B]/30 backdrop-blur-[2px] transition-opacity duration-200 ${
            dim.shown ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : null}

      {/* ---------- phones and tablets ---------- */}
      {MOBILE_HEADLINE ? (
        <header className="pb-3 lg:hidden">
          <h1 className="text-balance text-[30px] font-bold leading-[1.05] tracking-[-0.05em]">
            {HEADLINE}
            <span className="text-[#0A6CF0]">.</span>
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#0D121B]/65">{SUBLINE}</p>
        </header>
      ) : null}

      {/* phones: the search pill and the service chips stay pinned together at the top. Kept slim with tight padding. */}
      <div className="sticky  top-0 z-30 -mx-3 bg-[#F1F6FD]/95 px-3 pb-1.5 pt-1.5 backdrop-blur sm:-mx-8 sm:px-8 lg:hidden">
        {/* search pill: a touch shorter than before (44px). Change h-11 below to taste. */}
        <div className="[&_button]:!h-11 [&_a]:!h-11 flex justify-center">
          <MobileSearchPill value={search} onOpen={() => setOpenM(true)} />
        </div>
        {/* chips: back to their own original size */}
        <div className="mt-1.5">
          <MobileServiceChips value={search.service} onChange={(service) => setSearch({ ...search, service })} />
        </div>
      </div>
      <div className="h-3 lg:hidden" aria-hidden="true" />

      <MobileSearchSheet open={openM} onClose={() => setOpenM(false)} value={search} onChange={setSearch} />

      {/* ---------- desktop: the big bar, in the page ---------- */}
      <div className="relative z-30 hidden lg:block lg:pb-6 lg:pt-2">
        <div className="flex items-end justify-between gap-8">
          <div className="min-w-0 max-w-[40rem] pb-9">
            <h1
              ref={titleRef}
              className="text-balance text-4xl font-bold leading-[1.02] tracking-[-0.05em] will-change-transform xl:text-[3rem]"
            >
              {HEADLINE}
              <span className="text-[#0A6CF0]">.</span>
            </h1>
            <p ref={subRef} className="mt-4 max-w-md text-base leading-snug text-[#0D121B]/60 xl:text-lg">
              {SUBLINE}
            </p>
          </div>

          {/* stickers stand behind the bar: the bar covers their feet, like they are sitting on it */}
          <div
            ref={stickerRef}
            className="pointer-events-none relative z-0 -mb-4 mr-4 h-[104px] w-[260px] shrink-0 will-change-transform xl:mr-8 xl:h-[136px] xl:w-[340px]"
          >
            <ServiceStickers service={search.service} />
          </div>
        </div>

        <div ref={pillRef} className="relative z-10 will-change-transform">
          <DiscoverBar value={search} onChange={setSearch} onOpenChange={setHeroActive} />
        </div>
      </div>

      {/* ---------- desktop: the compact sticky pill ---------- */}
      <div
        ref={compactRef}
        className={`fixed z-30 hidden origin-top-right transition-[opacity,transform] duration-200 ease lg:block`}
        style={{
          top: FIXED_TOP,
          right: FIXED_RIGHT,
          opacity: showCompact ? 1 : 0,
          transform: showCompact ? "none" : "translateY(-6px) scale(0.96)",
          pointerEvents: showCompact ? "auto" : "none",
        }}
      >
        <div className="flex h-12 items-center rounded-2xl bg-[#0D121B] pl-1.5 pr-1 ring-1 ring-white/10">
          <button type="button" onClick={() => setOpenD("service")} aria-label={`Service: ${serviceText(search)}. Change`} className={`${seg} ${search.service ? "text-white" : "text-white/60"}`}>
            {serviceText(search)}
          </button>
          <span aria-hidden="true" className="h-5 w-px bg-white/15" />
          <button type="button" onClick={() => setOpenD("city")} aria-label={`State: ${stateText(search)}. Change`} className={`${seg} ${search.city ? "text-white" : "text-white/60"}`}>
            {stateText(search)}
          </button>
          <span aria-hidden="true" className="h-5 w-px bg-white/15" />
          <button type="button" onClick={() => setOpenD("q")} aria-label="Search by name or partner" className={`${seg} max-w-[9rem] ${search.q ? "text-white" : "text-white/60"}`}>
            {search.q || "Search"}
          </button>
          <button
            type="button"
            onClick={() => setOpenD("q")}
            aria-label="Open search"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#C8F54A] text-[#0D121B] outline-none transition-colors duration-150 hover:bg-[#D6FA6E] focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D121B]"
          >
            <Search className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ---------- desktop: the full bar growing out of the compact pill ---------- */}
      {popD.mounted ? (
        <div
          className={`fixed z-40 hidden origin-top-right rounded-[20px] transition-[opacity,transform] duration-200 ease lg:block ${
            popD.shown ? "translate-y-0 scale-100 opacity-100" : "-translate-y-1.5 scale-[0.92] opacity-0"
          }`}
          style={{ top: FIXED_TOP, right: FIXED_RIGHT, width: "min(56rem, calc(100vw - 17rem))" }}
        >
          <DiscoverBar value={search} onChange={setSearch} autoOpen={lastField.current} onDone={() => setOpenD(null)} />
        </div>
      ) : null}
    </>
  );
}