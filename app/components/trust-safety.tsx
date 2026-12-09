"use client";

import Image from "next/image";
import { Check } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

/**
 * Section 7: Trust and safety, bento grid (4 cards).
 *
 *   +---------------------------+---------------+
 *   | Screened bouncers  (navy) | 100+ customers|
 *   | text + checks | bouncer   | (lime, ring)  |
 *   +---------------+-----------+---------------+
 *   | Cars and stays  | Escrow payments (pale)  |
 *   | (blue)          | steps | receipt         |
 *   +-----------------+-------------------------+
 *
 * 7 / 5 on the top row, 5 / 7 on the bottom row, like the reference grid.
 * Cards are about 22rem tall (not 32), with moderate padding, bigger text,
 * and pictures that fill their half of the card.
 *
 * The 100+ card copies the middle card of your reference: a ring of photo
 * circles, a big number, one line under it.
 *
 * Only icon: a plain tick. Paper pieces are plain CSS.
 *
 * !! SAMPLE content: 100+, ₦85,000. Only publish what is true.
 *
 *   npm i gsap lucide-react
 */

const CUSTOMERS = 100;

/* ---------- sticker edge (same technique as the hero) ---------- */

const STAMPS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return { cos: Math.cos(a), sin: Math.sin(a) };
});

function StickerFilters() {
  const edge = 3;
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <filter id="ts-edge" x="-10%" y="-10%" width="120%" height="125%" colorInterpolationFilters="sRGB">
          {STAMPS.map((s, i) => (
            <feOffset key={i} in="SourceAlpha" dx={s.cos * edge} dy={s.sin * edge} result={`o${i}`} />
          ))}
          <feMerge result="spread">
            {STAMPS.map((_, i) => (
              <feMergeNode key={i} in={`o${i}`} />
            ))}
          </feMerge>
          <feFlood floodColor="#FFFFFF" />
          <feComposite in2="spread" operator="in" result="edge" />
          <feMerge result="sticker">
            <feMergeNode in="edge" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
          <feDropShadow in="sticker" dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.3" />
        </filter>
      </defs>
    </svg>
  );
}

/* ---------- shared pieces ---------- */

const card = "relative overflow-hidden rounded-[32px] p-6 sm:p-7 lg:min-h-[22.5rem]";
const headline =
  "text-[28px] font-semibold leading-[1.04] tracking-[-0.05em] sm:text-[32px] lg:text-[36px]";

function Pill({ children, className = "" }: { children: string; className?: string }) {
  return (
    <span
      className={`inline-flex w-fit rounded-full px-3.5 py-2 text-sm font-medium leading-none ${className}`}
    >
      {children}
    </span>
  );
}

// the only icon: a plain tick in a circle
function Tick({
  className = "bg-[#C8F54A] text-[#0D121B]",
  size = "size-6",
}: {
  className?: string;
  size?: string;
}) {
  return (
    <span className={`grid shrink-0 place-items-center rounded-full ${size} ${className}`}>
      <Check className="size-[60%]" strokeWidth={3.5} aria-hidden="true" />
    </span>
  );
}

// grey lines that stand in for text on the paper pieces
const Bar = ({ w, h = "h-2" }: { w: string; h?: string }) => (
  <span className={`block rounded-full bg-[#E6EAF0] ${h} ${w}`} />
);

function Stick({ src, box, tilt }: { src: string; box: string; tilt: number }) {
  return (
    <div data-pop className={`absolute ${box}`}>
      <div
        className="relative size-full"
        style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%" }}
      >
        <Image
          src={src}
          alt=""
          fill
          quality={100}
          sizes="280px"
          className="select-none object-contain object-bottom"
          style={{ filter: "url(#ts-edge)" }}
        />
      </div>
    </div>
  );
}

// torn bottom edge for the receipt
const zig = (() => {
  const n = 10;
  const pts = ["0% 0%", "100% 0%"];
  for (let i = n; i >= 0; i--) pts.push(`${(i * 100) / n}% ${i % 2 ? "94%" : "100%"}`);
  return `polygon(${pts.join(",")})`;
})();

/* ---------- 1. screened bouncers (navy, wide) ---------- */

const checks = ["Licensed agency", "NIN and guarantor", "Background check"];

function PersonnelCard() {
  return (
    <article
      data-tile
      className={`${card} grid gap-6 bg-[#161F2F] text-white ring-1 ring-inset ring-white/10 sm:grid-cols-[1fr_15rem] lg:col-span-7`}
    >
      <div className="relative z-10 flex flex-col">
        <Pill className="bg-[#C8F54A]  text-[#0D121B]">100% screened</Pill>
        <h3 className={`mt-5 ${headline}`}>
          Screened bouncers
          <span className="block text-white/45">and drivers.</span>
        </h3>
        <ul className="mt-auto grid gap-3 pt-8">
          {checks.map((c) => (
            <li key={c} data-pop className="flex items-center gap-3 text-[17px] font-medium">
              <Tick />
              {c}
            </li>
          ))}
        </ul>
      </div>

      {/* picture: fixed 15rem x 16rem, so it never shifts when the screen changes */}
      <div
        aria-hidden="true"
        className="relative mx-auto h-[16rem] w-[15rem] sm:mx-0 sm:self-end"
      >
        <span className="absolute -bottom-8 -right-6 size-64 rounded-full bg-white/[0.06]" />

        <Stick src="/bouncer.png" box="bottom-0 right-0 z-10 h-64 w-36" tilt={3} />

        {/* ID card, in front of the bouncer */}
        <div
          data-pop
          className="absolute bottom-10 left-0 z-20 h-[5.5rem] w-32 -rotate-6 overflow-hidden rounded-xl bg-white text-[#0D121B]"
        >
          <div className="flex h-4 items-center bg-[#0A6CF0] px-2">
            <span className="block h-1 w-9 rounded-full bg-white/80" />
          </div>
          <div className="flex gap-2 p-2">
            {/* photo */}
            <span className="relative block size-10 shrink-0 overflow-hidden rounded-md bg-[#E6EAF0]">
              <span className="absolute left-1/2 top-1.5 size-3.5 -translate-x-1/2 rounded-full bg-[#B7C0CD]" />
              <span className="absolute -bottom-3 left-1/2 size-8 -translate-x-1/2 rounded-full bg-[#B7C0CD]" />
            </span>
            {/* details */}
            <span className="block flex-1 space-y-1.5 pt-1">
              <Bar w="w-full" h="h-1.5" />
              <Bar w="w-2/3" h="h-1.5" />
              <Bar w="w-1/2" h="h-1.5" />
            </span>
          </div>
          <span className="absolute bottom-1.5 right-1.5">
            <Tick size="size-5" />
          </span>
        </div>
      </div>
    </article>
  );
}

/* ---------- 2. 100+ customers (lime, centred like the reference) ---------- */

// six photo circles in a ring (positions worked out for a 180px ring)
const ring = [
  { src: "/bb.jpg", x: 62, y: 0 },
  { src: "/kokopee/img-3.png", x: 116, y: 31 },
  { src: "/c.jpg", x: 116, y: 93 },
  { src: "/kokopee/img-6.png", x: 62, y: 124 },
  { src: "/h.jpg", x: 8, y: 93 },
  { src: "/b.jpg", x: 8, y: 31 },
];

function CustomersCard() {
  const label = `${CUSTOMERS}+`;
  return (
    <article
      data-tile
      className={`${card} flex flex-col items-center bg-[#C8F54A] text-center text-[#0D121B] lg:col-span-5`}
    >
      <div aria-hidden="true" className="relative h-[180px] w-[180px] shrink-0">
        {ring.map((r) => (
          <span
            key={r.src}
            data-pop
            className="absolute size-14 overflow-hidden rounded-full border-[3px] border-white bg-white/50"
            style={{ left: r.x, top: r.y }}
          >
            <Image src={r.src} alt="" fill quality={90} sizes="112px" className="object-cover" />
          </span>
        ))}
        <span
          data-pop
          className="absolute left-[66px] top-[66px] grid size-12 place-items-center rounded-full bg-[#0D121B]"
        >
          <Tick size="size-7" />
        </span>
      </div>

      <p
        aria-label={`${label} customers`}
        className="relative mt-auto text-[5.5rem] font-bold leading-[0.9] tracking-[-0.08em] sm:text-[6.5rem]"
      >
        <span aria-hidden="true" className="invisible">
          {label}
        </span>
        <span aria-hidden="true" data-count className="absolute font-bold tracking-[-0.1  rem]! inset-0">
          {label}
        </span>
      </p>
      <p className="mt-2 text-xl font-semibold tracking-[-0.03em] text-[#0D121B]/60 sm:text-2xl">
        happy customers and counting.
      </p>
    </article>
  );
}

/* ---------- 3. cars and stays (blue) ---------- */

function AssetsCard() {
  return (
    <article
      data-tile
      className={`${card} flex flex-col bg-[#0A6CF0] text-white lg:col-span-5`}
    >
      <Pill className="bg-[#C8F54A] text-[#0D121B]">Inspected and approved</Pill>
      <h3 className={`mt-5 ${headline}`}>
        Insured cars and stays
        <span className="block text-white/55">all inspected.</span>
      </h3>

      {/* picture: soft circle behind, inspection sheet, house, car */}
      <div aria-hidden="true" className="relative mx-auto mt-auto h-[13.5rem] w-[19.5rem] origin-bottom max-[400px]:scale-[0.85]">
        <span className="absolute -right-8 bottom-[-3rem] size-64 rounded-full bg-white/10" />
        {/* certificate: framed paper, title, lines, signature and a seal */}
        <div
          data-pop
          className="absolute right-0 top-0 h-28 w-40 rotate-3 rounded-xl bg-white p-1.5 text-[#0D121B]"
        >
          <div className="relative flex size-full flex-col items-center rounded-lg border border-[#0A6CF0]/35 px-3 pt-2">
            <span className="font-serif text-[17px] font-semibold leading-none tracking-[-0.01em]">
              Certificate
            </span>
            <span className="mt-2 block h-[5px] w-4/5 rounded-full bg-[#E6EAF0]" />
            <span className="mt-1.5 block h-[5px] w-3/5 rounded-full bg-[#E6EAF0]" />

            {/* signature */}
            <svg viewBox="0 0 48 16" fill="none" className="absolute bottom-2 left-3 h-4 w-12">
              <path
                d="M2 12c4-9 7-9 6-2s3 4 6-1 5 0 8-3 4 2 7 1 6-4 9-1"
                stroke="#0A6CF0"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* seal with ribbon tails */}
            <span className="absolute -bottom-1 right-3 block">
              <span className="absolute left-1 top-6 h-4 w-2 rotate-[14deg] rounded-b-sm bg-[#0A6CF0]" />
              <span className="absolute right-1 top-6 h-4 w-2 -rotate-[14deg] rounded-b-sm bg-[#0A6CF0]" />
              <Tick size="size-9" className="relative bg-[#C8F54A] text-[#0D121B] ring-2 ring-[#0A6CF0]" />
            </span>
          </div>
        </div>
        <Stick src="/house2.png" box="bottom-0 left-0 h-44 w-36" tilt={-3} />
        <Stick src="/car5.png" box="bottom-0 left-24 z-10 h-28 w-44" tilt={2} />
      </div>
    </article>
  );
}

/* ---------- 4. escrow payments (pale blue, wide) ---------- */

const steps = ["Payment secured", "Service confirmed", "Funds released"];

function EscrowCard() {
  return (
    <article
      data-tile
      className={`${card} grid gap-8 bg-[#E8F2FF] text-[#0D121B] sm:grid-cols-[1fr_auto] lg:col-span-7`}
    >
      <div className="flex flex-col">
        <Pill className="bg-[#0D121B] text-[#C8F54A]">Escrow protected</Pill>
        <h3 className={`mt-5 ${headline}`}>
          Your money is safe
          <span className="block text-[#0D121B]/40">until delivery.</span>
        </h3>

        {/* three steps that light up in order */}
        <ol aria-label="Payment steps" className="mt-auto grid gap-2.5 pt-8">
          {steps.map((s, i) => (
            <li
              key={s}
              data-step
              className={`flex items-center gap-3 rounded-2xl px-3.5 py-3 text-[17px] font-medium ${
                i === 0 ? "bg-[#0D121B] text-[#C8F54A]" : "bg-white text-[#0D121B]/60"
              }`}
            >
              <span
                data-num
                className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-medium ${
                  i === 0 ? "bg-[#C8F54A] text-[#0D121B]" : "bg-[#0D121B]/10 text-[#0D121B]/60"
                }`}
              >
                {i + 1}
              </span>
              {s}
            </li>
          ))}
        </ol>
      </div>

      {/* receipt with a torn edge */}
      <div aria-hidden="true" className="flex items-center justify-center sm:justify-end">
        <div
          data-pop
          className="w-56 rotate-[4deg] bg-white px-5 pb-10 pt-5 text-[#0D121B]"
          style={{ clipPath: zig }}
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-[#0D121B]/45">Receipt</span>
            <Tick size="size-7" />
          </div>
          <div className="mt-5 space-y-3.5">
            {["w-20", "w-14", "w-24"].map((w) => (
              <div key={w} className="flex items-center justify-between">
                <Bar w={w} />
                <Bar w="w-10" />
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-end justify-between border-t border-dashed border-[#0D121B]/20 pt-4">
            <span className="text-sm font-semibold text-[#0D121B]/45">Total</span>
            <span className="text-2xl font-medium leading-none tracking-[-0.04em]">₦85,000</span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ---------- section ---------- */

function Words({ text, underlineIndex }: { text: string; underlineIndex: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          className="relative mr-[0.2em] inline-block overflow-hidden pb-[0.12em] pt-[0.06em] -mb-[0.12em] -mt-[0.06em] align-top"
        >
          {i === underlineIndex && (
            <span
              data-underline
              aria-hidden="true"
              className="absolute bottom-[0.1em] left-0 h-[0.09em] w-full rounded-full bg-[#C8F54A]"
            />
          )}
          <span data-word className="relative z-10 inline-block">
            {w}
          </span>
        </span>
      ))}
    </>
  );
}

export default function TrustSafety() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const head = { trigger: el.querySelector("[data-ts-header]"), start: "top 80%" };
      gsap.from(el.querySelectorAll("[data-word]"), {
        yPercent: 115,
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.07,
        scrollTrigger: head,
      });
      gsap.from(el.querySelector("[data-underline]"), {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.7,
        ease: "power3.out",
        delay: 0.6,
        scrollTrigger: head,
      });

      // each card rises when it reaches the screen, its pieces pop in after
      gsap.utils.toArray<HTMLElement>("[data-tile]", el).forEach((tile) => {
        const t = { trigger: tile, start: "top 88%" };
        gsap.from(tile, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out", scrollTrigger: t });
        gsap.from(tile.querySelectorAll("[data-pop]"), {
          scale: 0.9,
          opacity: 0,
          duration: 0.6,
          ease: "back.out(1.8)",
          stagger: 0.08,
          delay: 0.4,
          scrollTrigger: t,
        });
      });

      // the number counts up
      const num = el.querySelector<HTMLElement>("[data-count]");
      if (num) {
        const obj = { v: 0 };
        num.textContent = "0+";
        gsap.to(obj, {
          v: CUSTOMERS,
          duration: 1.8,
          ease: "power2.out",
          scrollTrigger: { trigger: num, start: "top 90%" },
          onUpdate: () => {
            num.textContent = `${Math.round(obj.v)}+`;
          },
        });
      }

      // escrow: the three steps light up one after another and stay lit
      const rows = gsap.utils.toArray<HTMLElement>("[data-step]", el);
      if (rows.length) {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: rows[0], start: "top 88%" },
          delay: 0.8,
        });
        rows.slice(1).forEach((r) => {
          tl.to(
            r,
            { backgroundColor: "#0D121B", color: "#C8F54A", duration: 0.4, ease: "power2.out" },
            "+=0.9",
          );
          tl.to(
            r.querySelector("[data-num]"),
            { backgroundColor: "#C8F54A", color: "#0D121B", duration: 0.4, ease: "power2.out" },
            "<",
          );
        });
      }
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);

  return (
    <section
      id="safety"
      ref={root}
      className="relative overflow-hidden bg-[#0D121B] px-3 pb-24 pt-24 text-white antialiased sm:px-5 md:pb-32 md:pt-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-0 h-[30rem] w-[30rem] rounded-full bg-[#0A6CF0]/20 blur-3xl"
      />
      <StickerFilters />

      <div className="relative mx-auto max-w-6xl">
        <header data-ts-header className="mx-auto max-w-3xl text-center">
          <h2 className="text-balance text-5xl font-bold leading-[0.92] tracking-[-0.07em] md:text-6xl xl:text-7xl">
            <Words text="Trust is built in." underlineIndex={2} />
          </h2>
        </header>

        {/* even 16px gaps, 7/5 then 5/7 */}
        <div data-grid className="mt-14 grid gap-4 md:mt-20 lg:grid-cols-12">
          <PersonnelCard />
          <CustomersCard />
          <AssetsCard />
          <EscrowCard />
        </div>
      </div>
    </section>
  );
}