"use client";

import Image from "next/image";
import { ArrowRight, Pause, Play } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "./button";

/**
 * Section 4: "Browse before you book" (sharp version).
 *
 * A dark wall of portrait cards with ONE sharp card in the middle (white
 * border, a little bigger). Every other card is blurred and dimmed. No
 * shadows, no glow.
 *
 * What makes it sharper than before:
 *  - photos load at real retina size (quality 90, larger `sizes`)
 *  - the active card has NO blur filter at all, so the scale never softens it
 *  - the wall is moved by whole pixels, so text never lands on a half pixel
 *  - one corner radius for the card, its border, its link and its focus ring
 *  - card titles are semibold, so they hold up on the photo
 *  - hover on a blurred card sharpens it a little, to show it is clickable
 *
 * Nothing moves until the visitor presses "Start tour". Then the spotlight
 * glides from card to card; "Stop tour" freezes it again.
 *
 *  - category chips: pick Bouncers, Cars or Apartments and the spotlight
 *    jumps to the first one; the other categories fade right down
 *  - click a blurred card to bring it to the middle; click the sharp card
 *    to go to sign-up
 *  - the tour also stops by itself when the section is off-screen
 *
 * The ring of cards around the edge is decoration (aria-hidden, not
 * clickable): it just stops the wall from running out of cards.
 *
 * !! Listings are SAMPLE DATA. Replace titles, prices, partners and photos.
 *    Keep exactly 15 in `layout` (5 columns x 3 rows).
 */

type Cat = "Bouncer" | "Car" | "Apartment";

type Listing = {
  id: string;
  cat: Cat;
  title: string;
  price: string;
  partner: string;
  open: number;
  img: string;
  pos?: string;
};

// ---- SAMPLE DATA (15, in grid order: 5 columns x 3 rows) ----
const layout: Listing[] = [
  { id: "b1", cat: "Bouncer", title: "Event door team", price: "from ₦120,000/night", partner: "Shield Group", open: 6, img: "/bb.jpg", pos: "50% 30%" },
  { id: "c1", cat: "Car", title: "Executive sedan with driver", price: "from ₦85,000/day", partner: "Arrow Fleet", open: 9, img: "/kokopee/img-6.png", pos: "50% 60%" },
  { id: "a1", cat: "Apartment", title: "3-bed in Maitama", price: "₦6.5m/year", partner: "Crest Homes", open: 4, img: "/kokopee/img-12.webp" },
  { id: "b2", cat: "Bouncer", title: "Personal protection", price: "from ₦60,000/day", partner: "Shield Group", open: 3, img: "/kokopee/img-1.png", pos: "40% 35%" },
  { id: "c2", cat: "Car", title: "SUV for a weekend", price: "from ₦120,000/day", partner: "Arrow Fleet", open: 5, img: "/kokopee/img-7.png", pos: "50% 70%" },

  { id: "a2", cat: "Apartment", title: "Studio in Lekki", price: "₦3.2m/year", partner: "Crest Homes", open: 7, img: "/kokopee/img-9.webp", pos: "20% 60%" },
  { id: "b3", cat: "Bouncer", title: "Club security crew", price: "from ₦180,000/night", partner: "Shield Group", open: 2, img: "/b.jpg", pos: "50% 30%" },
  { id: "c3", cat: "Car", title: "Airport pickup van", price: "from ₦45,000/trip", partner: "Arrow Fleet", open: 8, img: "/kokopee/img-5.png", pos: "50% 60%" },
  { id: "a3", cat: "Apartment", title: "2-bed in Wuse 2", price: "₦4.8m/year", partner: "Crest Homes", open: 5, img: "/kokopee/img-3.png" },
  { id: "b4", cat: "Bouncer", title: "Wedding security", price: "from ₦90,000/day", partner: "Shield Group", open: 4, img: "/kokopee/img-1.png", pos: "50% 55%" },

  { id: "c4", cat: "Car", title: "Wedding car with chauffeur", price: "from ₦150,000/day", partner: "Arrow Fleet", open: 3, img: "/kokopee/img-6.png", pos: "50% 40%" },
  { id: "a4", cat: "Apartment", title: "Duplex in Gwarinpa", price: "₦5.4m/year", partner: "Crest Homes", open: 2, img: "/kokopee/img-12.webp", pos: "60% 50%" },
  { id: "b5", cat: "Bouncer", title: "Corporate event detail", price: "from ₦140,000/day", partner: "Shield Group", open: 5, img: "/bb.jpg", pos: "50% 55%" },
  { id: "c5", cat: "Car", title: "Pickup for the weekend", price: "from ₦95,000/day", partner: "Arrow Fleet", open: 6, img: "/kokopee/img-7.png", pos: "50% 40%" },
  { id: "a5", cat: "Apartment", title: "Serviced flat in Garki", price: "₦3.9m/year", partner: "Crest Homes", open: 8, img: "/kokopee/img-3.png", pos: "50% 40%" },
];

const filters: { key: "All" | Cat; label: string }[] = [
  { key: "All", label: "All" },
  { key: "Bouncer", label: "Bouncers" },
  { key: "Car", label: "Cars" },
  { key: "Apartment", label: "Apartments" },
];

// ---- the wall: the 15 real cards, plus a ring of 1 card all around ----
const COLS = 5;
const ROWS = 3;
const RING = 1;
const TOTAL_COLS = COLS + RING * 2;
const TOTAL_ROWS = ROWS + RING * 2;

type Cell = { key: string; listing: Listing; real: boolean };

const cells: Cell[] = [];
for (let r = 0; r < TOTAL_ROWS; r++) {
  for (let c = 0; c < TOTAL_COLS; c++) {
    const real = r >= RING && r < RING + ROWS && c >= RING && c < RING + COLS;
    const listing = real
      ? layout[(r - RING) * COLS + (c - RING)]
      : layout[(r * 3 + c * 2 + 7) % layout.length];
    cells.push({ key: `r${r}c${c}`, listing, real });
  }
}
const byKey: Record<string, Cell> = Object.fromEntries(cells.map((c) => [c.key, c]));

// the tour visits the real cards like a snake: left to right, then back
const snake: string[] = [];
for (let r = 0; r < ROWS; r++) {
  const cols = Array.from({ length: COLS }, (_, i) => i);
  if (r % 2) cols.reverse();
  for (const c of cols) snake.push(`r${r + RING}c${c + RING}`);
}

// the card in the middle of the wall: the one that is sharp at the start
const CENTER = `r${RING + Math.floor(ROWS / 2)}c${RING + Math.floor(COLS / 2)}`;

const INTERVAL = 2800; // ms the spotlight stays on a card while touring

type State = "active" | "near" | "off";

// one radius for the card, its link/button and its focus ring
const RADIUS = "rounded-2xl";

// no shadows anywhere. The active card has no filter at all (not even blur-0),
// so the browser never softens it when it scales up.
const stateClass: Record<State, string> = {
  active: "scale-[1.04] border-white opacity-100 [filter:none]",
  near: "border-white/20 opacity-60 blur-[3px] group-hover:border-white/50 group-hover:opacity-90 group-hover:blur-[1px] sm:blur-[4px] sm:group-hover:blur-[1.5px]",
  off: "border-white/10 opacity-[0.12] blur-[3px] sm:blur-[4px]",
};

function Face({ l, state, real }: { l: Listing; state: State; real: boolean }) {
  return (
    <div
      className={`relative h-full w-full overflow-hidden ${RADIUS} bg-[#16202F] transition-[opacity,transform,border-color,filter] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${stateClass[state]}`}
    >
      <Image
        src={l.img}
        alt={real ? l.title : ""}
        fill
        quality={90}
        sizes="(min-width: 1024px) 440px, (min-width: 640px) 400px, 300px"
        className="select-none object-cover"
        style={{ objectPosition: l.pos ?? "50% 50%" }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0D121B]/90 via-[#0D121B]/10 to-transparent"
      />
      {/* <span className="absolute left-2 top-2 rounded-full bg-[#C8F54A] px-2 py-0.5 text-[10px] font-semibold leading-tight text-[#0D121B] sm:left-3 sm:top-3 sm:px-2.5 sm:text-xs">
        {l.cat}
      </span> */}
      <div className="absolute inset-x-0 bottom-0 p-2.5 text-left text-white sm:p-3">
        <p className="text-[13px] font-semibold leading-tight tracking-[-0.02em] sm:text-lg">
          {l.title}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/85 sm:mt-1.5 sm:gap-2 sm:text-[13px]">
          <span className="size-1.5 shrink-0 rounded-full bg-[#C8F54A]" aria-hidden="true" />
          <span className="shrink-0">{l.open} open</span>
          <span className="hidden truncate sm:inline">
            <span className="mr-2 text-white/40" aria-hidden="true">
              /
            </span>
            {l.price}
          </span>
        </p>
      </div>
    </div>
  );
}

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-[#C8F54A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D121B]";

export default function BrowsePreview() {
  const root = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cellRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [filter, setFilter] = useState<"All" | Cat>("All");
  const [active, setActive] = useState<string>(CENTER);
  const [offset, setOffset] = useState<{ x: number; y: number } | null>(null);
  const [animate, setAnimate] = useState(false);
  const [tick, setTick] = useState(0);

  const [playing, setPlaying] = useState(false); // the tour is opt-in
  const [visible, setVisible] = useState(true);

  // the cards the spotlight may visit (all, or only the chosen category)
  const order = useMemo(
    () => snake.filter((k) => filter === "All" || byKey[k].listing.cat === filter),
    [filter],
  );

  const counts = useMemo(() => {
    const n = (cat: Cat) => layout.filter((l) => l.cat === cat).length;
    return { All: layout.length, Bouncer: n("Bouncer"), Car: n("Car"), Apartment: n("Apartment") };
  }, []);

  // keep the active card in the centre of the stage (whole pixels only,
  // so nothing is drawn on a half pixel and goes soft)
  useEffect(() => {
    const stage = stageRef.current;
    const el = cellRefs.current[active];
    if (!stage || !el) return;
    setOffset({
      x: Math.round(stage.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2)),
      // a touch above centre: the glass panel overlaps the bottom of the stage
      y: Math.round(stage.clientHeight / 2 - (el.offsetTop + el.offsetHeight / 2) - 24),
    });
  }, [active, tick]);

  // switch the glide on only after the first position, so it does not fly in
  useEffect(() => {
    if (offset && !animate) {
      const id = requestAnimationFrame(() => setAnimate(true));
      return () => cancelAnimationFrame(id);
    }
  }, [offset, animate]);

  // recentre when the stage changes size (resize, breakpoints)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => setTick((t) => t + 1));
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // stop the tour when the section is off-screen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.25,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the tour: only runs after "Start tour"
  useEffect(() => {
    if (!playing || !visible || order.length < 2) return;
    const id = setTimeout(() => {
      setActive((a) => order[(order.indexOf(a) + 1) % order.length] ?? order[0]);
    }, INTERVAL);
    return () => clearTimeout(id);
  }, [active, playing, visible, order]);

  const chooseFilter = (f: "All" | Cat) => {
    setFilter(f);
    const next = snake.filter((k) => f === "All" || byKey[k].listing.cat === f);
    setActive(f === "All" ? CENTER : next[0]);
  };

  const current = byKey[active].listing;
  const touring = playing && visible && order.length > 1;

  return (
    <section
      id="browse"
      ref={root}
      className="relative overflow-hidden bg-[#0D121B] py-16 text-white antialiased sm:py-24 md:py-28"
    >
      <div className="mx-auto max-w-6xl px-3 sm:px-5">
        {/* heading: first line strong, second line faded */}
        <div className="grid gap-6 px-1 sm:gap-8 sm:px-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:items-end lg:gap-16">
          <h2 className="text-balance text-[2.6rem] font-bold leading-[0.95] tracking-[-0.06em] sm:text-5xl md:text-6xl xl:text-7xl">
            <span className="block">Browse before</span>
            <span className="block text-white/40">you book.</span>
          </h2>
          <div>
            <p className="text-pretty text-[15px] text-white/70 md:text-lg">
              <span className="font-semibold text-white">Transparency first.</span> See photos,
              specs, pricing and availability before you sign up.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:mt-6 sm:flex-row">
              <Button
                href="#get-started"
                size="lg"
                variant="primary"
                className="w-full sm:w-auto"
                rightIcon={<ArrowRight />}
              >
                Create an account
              </Button>
              <Button href="#how-it-works" size="lg" variant="glass" className="w-full sm:w-auto">
                How it works
              </Button>
            </div>
          </div>
        </div>

        {/* category chips */}
        <div
          role="group"
          aria-label="Choose what to browse"
          className="mt-8 flex gap-2 overflow-x-auto px-1 pb-1 sm:mt-10 sm:px-0"
        >
          {filters.map((f) => {
            const on = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={on}
                onClick={() => chooseFilter(f.key)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm span-content transition-colors ${focusRing} ${
                  on
                    ? "bg-[#C8F54A] text-[#0D121B]"
                    : "bg-white/10 text-white/75 hover:bg-white/15"
                }`}
              >
                {f.label}{" "}
                <span className={on ? "text-[#0D121B]/60" : "text-white/45"}>{counts[f.key]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* the wall: full width of the page, fading out at the edges */}
      <div
        ref={stageRef}
        className="relative mt-5 h-[26rem] overflow-hidden [--cw:8.75rem] sm:mt-6 sm:h-[34rem] sm:[--cw:12rem] lg:h-[38rem] lg:[--cw:13rem]"
        style={{
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 50%, #000 40%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 50%, #000 40%, transparent 100%)",
        }}
      >
        <div
          className={`absolute left-0 top-0 grid w-max gap-2.5 sm:gap-5 ${
            animate
              ? "transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
              : ""
          }`}
          style={{
            gridTemplateColumns: `repeat(${TOTAL_COLS}, var(--cw))`,
            transform: `translate3d(${offset?.x ?? 0}px, ${offset?.y ?? 0}px, 0)`,
            opacity: offset ? 1 : 0,
          }}
        >
          {cells.map((cell) => {
            const l = cell.listing;
            const isActive = cell.key === active;
            const dim = filter !== "All" && l.cat !== filter;
            const state: State = isActive ? "active" : dim ? "off" : "near";

            return (
              <div
                key={cell.key}
                ref={(n) => {
                  cellRefs.current[cell.key] = n;
                }}
                className="aspect-[5/7] w-[var(--cw)]"
              >
                {!cell.real ? (
                  <div aria-hidden="true" className="h-full w-full">
                    <Face l={l} state={dim ? "off" : "near"} real={false} />
                  </div>
                ) : isActive ? (
                  <a
                    href="#get-started"
                    aria-label={`${l.title}, ${l.cat}. Open listing`}
                    className={`group block h-full w-full ${RADIUS} ${focusRing}`}
                  >
                    <Face l={l} state="active" real />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActive(cell.key)}
                    aria-label={`${l.title}, ${l.cat}. Bring to the middle`}
                    className={`group block h-full w-full ${RADIUS} ${focusRing}`}
                  >
                    <Face l={l} state={state} real />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* what is in the middle right now, and the button that starts the tour */}
      <div className="relative z-10 mx-auto -mt-14 max-w-3xl px-3 sm:-mt-24 sm:px-5">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-[#1A2333] p-4 ring-1 ring-white/10 sm:rounded-[1.75rem] sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
            <div aria-live="polite" className="min-w-0">
              <p className="flex items-center gap-2 text-sm text-white/70">
                <span className="rounded-full bg-[#C8F54A] px-2.5 py-0.5 text-xs font-semibold text-[#0D121B]">
                  {current.cat}
                </span>
                {current.partner}
              </p>
              <p className="mt-2 text-xl font-bold leading-tight tracking-[-0.04em] sm:text-3xl">
                {current.title}
              </p>
              <p className="mt-1 text-sm text-white/75 sm:text-[15px]">
                {current.price}
                <span className="mx-2 text-white/35" aria-hidden="true">
                  /
                </span>
                {current.open} open now
              </p>
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-2.5 sm:flex sm:items-center">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-pressed={playing}
                className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[10px] bg-white/10 px-4 text-[15px] font-medium text-white outline-none transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-[#C8F54A]"
              >
                {playing ? (
                  <Pause className="size-4" aria-hidden="true" />
                ) : (
                  <Play className="size-4" aria-hidden="true" />
                )}
                {playing ? "Stop tour" : "Start tour"}
              </button>
              <Button
                href="#get-started"
                size="md"
                variant="primary"
                rightIcon={<ArrowRight />}
              >
                Open listing
              </Button>
            </div>
          </div>

          {/* timer line: only while the tour is running */}
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10">
            {touring && (
              <span
                key={active}
                className="browse-progress block h-full origin-left bg-[#C8F54A]"
                style={{ animationDuration: `${INTERVAL}ms` }}
              />
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes browse-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .browse-progress { animation-name: browse-progress; animation-timing-function: linear; animation-fill-mode: forwards; }
        @media (prefers-reduced-motion: reduce) { .browse-progress { animation: none; } }
      `}</style>
    </section>
  );
}