import Image from "next/image";
import { ArrowUp } from "lucide-react";

/**
 * Footer, laid out like your reference, in JACS colours.
 *
 *   blue frame (starts in the exact blue the CTA ends in, so they flow as one;
 *   the CTA stickers stand on the top edge of the white card)
 *   +----------------------------------------------+
 *   |  WHITE CARD                                  |
 *   |  logo + one line        Services Explore Join|
 *   |                                              |
 *   |  big tagline                       Follow us |
 *   +----------------------------------------------+
 *   [bouncer] [photo][photo][photo][photo][photo][photo] [house]
 *   ----------- navy bar: copyright, Privacy, Terms, Back to top
 *
 * Photo row: the six photos tilt a little and sit on a gentle wave. On phones
 * only three show; stickers show from lg up. Photos are flex-1, so the row
 * always fills the width with no gaps or overflow.
 * Server component (no client code).
 *
 * PLACEHOLDERS to replace: the social links (#), "Privacy" and "Terms" (#),
 * and the #join links if you have real sign-up pages.
 * (The old "Our work" gallery and the giant JACS wordmark are not used here.)
 */

const cols = [
  {
    title: "Services",
    links: [
      { l: "Bouncers & security", h: "#services" },
      { l: "Car rentals & drivers", h: "#services" },
      { l: "Apartment rentals", h: "#services" },
    ],
  },
  {
    title: "Explore",
    links: [
      { l: "Browse listings", h: "#browse" },
      { l: "How it works", h: "#how-it-works" },
      { l: "Safety & trust", h: "#safety" },
      { l: "FAQ", h: "#faq" },
    ],
  },
  {
    title: "Join",
    links: [
      { l: "Sign up as a customer", h: "#join" },
      { l: "Apply as driver or partner", h: "#join" },
    ],
  },
];

const socials = [
  { l: "Instagram", h: "#" },
  { l: "X", h: "#" },
  { l: "LinkedIn", h: "#" },
  { l: "TikTok", h: "#" },
];

// photo row: tilt (deg) and a small vertical nudge (rem) for the wave
const photos = [
  { src: "/security/s5.jpg", tilt: -4, y: 0.75, show: "" },
  { src: "/apartment/a4.jpg", tilt: 3, y: 0, show: "" },
  { src: "/cars/c1.jpg", tilt: -2, y: 0.75, show: "" },
  { src: "/security/s8.jpg", tilt: 4, y: 0, show: "max-sm:hidden" },
  { src: "/apartment/a8.jpg", tilt: -3, y: 0.75, show: "max-lg:hidden" },
  { src: "/cars/c7.jpg", tilt: 2, y: 0, show: "max-lg:hidden" },
];

/* die-cut sticker edge, same technique as the hero */
const STAMPS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return { cos: Math.cos(a), sin: Math.sin(a) };
});

function StickerFilter() {
  const edge = 3;
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <filter id="ft-edge" x="-10%" y="-10%" width="120%" height="125%" colorInterpolationFilters="sRGB">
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
          <feDropShadow in="sticker" dx="0" dy="8" stdDeviation="6" floodColor="#062870" floodOpacity="0.3" />
        </filter>
      </defs>
    </svg>
  );
}

function Sticker({ src, tilt, className }: { src: string; tilt: number; className: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative shrink-0 max-lg:hidden ${className}`}
      style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%" }}
    >
      <Image
        src={src}
        alt=""
        fill
        quality={100}
        sizes="200px"
        className="select-none object-contain object-bottom"
        style={{ filter: "url(#ft-edge)" }}
      />
    </div>
  );
}

type SiteFooterProps = {
  year?: number;
};

export default function SiteFooter({ year = 2026 }: SiteFooterProps) {
  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-[#0A56C4] to-[#0A6CF0] text-white antialiased">
      <StickerFilter />

      {/* white card */}
      <div className="px-3 sm:px-5">
        <div className="mx-auto flex z-20 max-w-[88rem] flex-col justify-between rounded-[32px] bg-white p-6 text-[#0D121B] sm:p-10 lg:min-h-[30rem] lg:p-12">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:gap-20">
            {/* brand */}
            <div>
              <a
  href="#hero"
  aria-label="JACS, back to top"
  className={
    "relative inline-flex size-10 shrink-0 select-none items-center justify-center overflow-hidden rounded-xl bg-[#0D121B] " +
    "shadow-[0_1px_3px_rgba(13,18,27,0.35),0_4px_10px_rgba(13,18,27,0.18)] " +
    "transition-[transform,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] " +
    "hover:-translate-y-0.5 hover:shadow-[0_3px_8px_rgba(13,18,27,0.35),0_8px_16px_rgba(13,18,27,0.2)] " +
    "active:translate-y-0 active:scale-[0.98] " +
    "after:pointer-events-none after:absolute after:inset-0 after:rounded-xl " +
    "after:bg-[linear-gradient(rgba(255,255,255,0.14),rgba(255,255,255,0)_55%,rgba(0,0,0,0.12))] " +
    "after:shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_0_0_1px_rgba(255,255,255,0.12)] " +
    "outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A6CF0]"
  }
>
  <Image
    src="/logo.png"
    alt="JACS"
    width={40}
    height={40}
    className="size-full object-cover"
  />
</a>
              <p className="mt-5 max-w-sm text-[17px] leading-normal text-[#0D121B]/65">
                Verified security, rides and stays, all in one place.
              </p>
            </div>

            {/* links */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:justify-items-end">
              {cols.map((c) => (
                <nav key={c.title} aria-label={c.title} className="lg:min-w-[9rem]">
                  <p className="text-sm font-medium text-[#0D121B]/40">{c.title}</p>
                  <ul className="mt-3 space-y-0.5">
                    {c.links.map((l) => (
                      <li key={l.l}>
                        <a
                          href={l.h}
                          className="block py-1.5 text-[16px] font-medium leading-snug text-[#0D121B] outline-none transition-colors hover:text-[#0A6CF0] focus-visible:text-[#0A6CF0]"
                        >
                          {l.l}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              ))}
            </div>
          </div>

          {/* tagline + socials */}
          <div className="mt-16 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between lg:mt-20">
            <h3 className="max-w-xl font-semibold leading-[1.05] tracking-[-0.05em] text-[34px] sm:text-5xl lg:text-[3.5rem]">
              Your next booking
              <span className="block text-[#0D121B]/35 font-semibold">could be one tap away.</span>
            </h3>

            <div>
              <p className="text-sm font-semibold text-[#0D121B]/40">Follow us</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <li key={s.l}>
                    <a
                      href={s.h}
                      className="inline-flex rounded-full bg-[#0D121B]/[0.06] px-4 py-2 text-sm font-semibold text-[#0D121B] transition-colors hover:bg-[#0A6CF0] hover:text-white"
                    >
                      {s.l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* photo row: stickers on the ends, six tilted photos between */}
      <div aria-hidden="true" className="mx-auto flex max-w-[88rem] items-end gap-2 px-3 pb-6 pt-8 sm:gap-3 sm:px-5 sm:pt-10 lg:gap-4">
        <Sticker src="/car.png" tilt={-3} className="h-48 w-[10%] xl:h-56" />

        {photos.map((p) => (
          <div
            key={p.src}
            className={`relative aspect-[3/4] min-w-0 flex-1 overflow-hidden rounded-[18px] bg-white/20 sm:rounded-[22px] ${p.show}`}
            style={{ transform: `translateY(${p.y}rem) rotate(${p.tilt}deg)` }}
          >
            <Image
              src={p.src}
              alt=""
              fill
              quality={90}
              sizes="(min-width: 1024px) 190px, (min-width: 640px) 22vw, 30vw"
              className="select-none object-cover"
            />
          </div>
        ))}

        <Sticker src="/house.png" tilt={3} className="h-48 w-[10%] xl:h-56" />
      </div>

      {/* navy bar */}
      <div className="bg-[#0D121B]">
        <div className="mx-auto flex max-w-[88rem] flex-col items-center gap-4 px-5 py-5 text-sm text-white/55 sm:flex-row sm:justify-between">
          <p>&copy; {year} JACS. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#" className="transition-colors hover:text-white">
              Privacy
            </a>
            <a href="#" className="transition-colors hover:text-white">
              Terms
            </a>
            <a
              href="#hero"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-medium text-white transition-colors hover:bg-[#C8F54A] hover:text-[#0D121B]"
            >
              Back to top
              <ArrowUp className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}