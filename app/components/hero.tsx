import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { Button } from "./button";
import HeroScrollFx from "./heroScrollFx";

/**
 * JACS hero (redesign)
 *
 * From your sketch and the reference: a calm, centred hero.
 *  - at the top, a small group of STICKER cut-outs (house in the middle,
 *    bouncer and car beside it): an even white die-cut edge, a soft shadow
 *    and a slight tilt each. They stand right on top of the headline, like
 *    the skyline in your drawing
 *  - the headline, one line of text and two buttons
 *  - round photos of bouncers, houses and cars placed around the text, each in
 *    a thin ring (lg and up). They pop in once and then stay still. On phones
 *    they become a tidy row under the buttons instead.
 *
 * Swap any photo in the `circles` list below (src, alt, position, size).
 * Scroll behaviour (pin + staggered exit) comes from heroScrollFx.tsx, which
 * looks for data-hero-content and data-hero-sticker.
 *
 * Sticker edge: drawn by an SVG filter (see StickerFilters), so there is
 * nothing to install or run. It stamps the picture's outline 24 times in a
 * circle, which gives the same thickness on every edge, with round corners.
 * Thicker or thinner: change `edge` in StickerFilters (1.5 = phones, 2.5 = sm and up).
 * How close the stickers sit to the headline: the negative margin on the <h1>.
 *
 * Icons: lucide-react
 */

// the three cut-outs that stand on top of the headline
// (box = where it stands, tilt = sticker-like angle in degrees)
const skyline = [
  {
    src: "/bouncer2.png",
    alt: "Bouncer with arms crossed",
    box: "left-[16%] bottom-0 z-10 h-full w-[15%]",
    tilt: -4,
    delay: "0.15s",
  },
  {
    src: "/house2.png",
    alt: "Modern house",
    box: "left-1/2 bottom-0 h-[86%] w-[46%] -translate-x-1/2",
    tilt: 1.5,
    delay: "0s",
  },
  {
    src: "/car3.png",
    alt: "Black sedan",
    box: "right-[2%] bottom-0 z-10 h-[52%] w-[40%]",
    tilt: 4,
    delay: "0.3s",
  },
];

// round photos around the text. pos = where it sits and how big it is.
// (three sizes: 64 / 72 / 80px on lg, 80 / 96 / 112px on xl)
type Circle = { src: string; alt: string; pos: string };
const circles: Circle[] = [
  { src: "/security/s2.jpg", alt: "Bouncer", pos: "left-[4%] top-[24%] size-20 xl:size-28" },
  { src: "/apartment/a1.jpg", alt: "Apartment", pos: "left-[16%] top-[9%] size-16 xl:size-20" },
  { src: "/cars/c1.jpg", alt: "Car", pos: "left-[2%] top-[58%] size-[4.5rem] xl:size-24" },
  { src: "/apartment/a2.jpg", alt: "House", pos: "left-[14%] bottom-[10%] size-20 xl:size-28" },
  { src: "/cars/c10.jpg", alt: "Car", pos: "right-[4%] top-[22%] size-20 xl:size-28" },
  { src: "/security/s3.jpg", alt: "Bouncer", pos: "right-[16%] top-[9%] size-16 xl:size-20" },
  { src: "/apartment/a9.jpg", alt: "Apartment", pos: "right-[2%] top-[56%] size-[4.5rem] xl:size-24" },
  { src: "/security/s7.jpg", alt: "Bouncer", pos: "right-[13%] bottom-[10%] size-20 xl:size-28" },
];

// An even white die-cut edge for the cut-outs.
// The outline is stamped 24 times around a circle of radius `edge` and merged,
// so every edge gets the same thickness and corners come out round.
const STAMPS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return { cos: Math.cos(a), sin: Math.sin(a) };
});

function StickerFilter({ id, edge }: { id: string; edge: number }) {
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="125%" colorInterpolationFilters="sRGB">
      {STAMPS.map((s, i) => (
        <feOffset key={i} in="SourceAlpha" dx={s.cos * edge} dy={s.sin * edge} result={`o${i}`} />
      ))}
      <feMerge result="spread">
        {STAMPS.map((_, i) => (
          <feMergeNode key={i} in={`o${i}`} />
        ))}
      </feMerge>
      <feFlood floodColor="#fff" />
      <feComposite in2="spread" operator="in" result="edge" />
      <feMerge result="sticker">
        <feMergeNode in="edge" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
      <feDropShadow in="sticker" dx="0" dy="10" stdDeviation="7" floodColor="#062870" floodOpacity="0.3" />
    </filter>
  );
}

function StickerFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <StickerFilter id="hero-sticker-sm" edge={1.5} />
        <StickerFilter id="hero-sticker-lg" edge={2.5} />
      </defs>
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// one round photo in a thin ring
function Ring({ src, alt }: { src: string; alt: string }) {
  return (
    <span className="block size-full rounded-full bg-white p-0.5 ring-1 ring-white">
      <span className="relative block size-full overflow-hidden rounded-full bg-white">
        <Image src={src} alt={alt} quality={100} fill sizes="160px" className="object-cover" />
      </span>
    </span>
  );
}

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative h-screen max-h-[900px] isolate flex min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#0A6CF0] via-[#1E8BFF] to-[#8CCBFF] px-4 pb-20 pt-28 text-white sm:px-5 sm:pt-32 md:pb-28"
    >
      {/* soft light behind the text */}
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[820px] max-w-full -translate-x-1/2 rounded-full bg-white/20 blur-3xl" />

      {/* round photos around the text (lg and up) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-[1400px] -translate-x-1/2 lg:block"
      >
        {circles.map((c, i) => (
          <div key={c.src + i} data-hero-sticker className={`absolute ${c.pos}`}>
            <div className="hero-pop size-full" style={{ animationDelay: `${0.25 + i * 0.09}s` }}>
              <Ring src={c.src} alt={c.alt} />
            </div>
          </div>
        ))}
      </div>

      <StickerFilters />
      <HeroScrollFx />

      <div
        data-hero-content
        className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center"
      >
        {/* the skyline: house, bouncer and car as stickers, standing on the headline */}
        <div className="relative z-0 w-[min(34rem,92%)]">
          <div className="relative h-[9.5rem] sm:h-[12rem] md:h-[14rem]">
            {skyline.map((s) => (
              // outer = position only, middle = the rise animation, inner = the tilt
              <div key={s.src} className={`absolute ${s.box}`}>
                <div className="hero-rise size-full" style={{ animationDelay: s.delay }}>
                  <div
                    className="relative size-full"
                    style={{ transform: `rotate(${s.tilt}deg)`, transformOrigin: "50% 100%" }}
                  >
                    <Image
                      src={s.src}
                      alt={s.alt}
                      fill
                      priority
                      quality={100}
                      sizes="(min-width: 768px) 260px, 40vw"
                      className="hero-sticker select-none object-contain object-bottom"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <h1 className="relative z-10 -mt-1 max-w-3xl text-balance text-3xl font-bold leading-[0.98] tracking-[-0.07em] sm:-mt-2 sm:text-5xl md:text-6xl">
          One team for your next home, ride and protection.
        </h1>

        <p className="mt-5 max-w-lg text-pretty text-base leading-normal text-white/90 sm:text-lg">
          Hire a trusted bouncer, find a house that fits, or pick out your next
          car. Talk to JACS and we handle the rest.
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Button
            href="#get-started"
            size="md"
            variant="primary"
            className="w-full sm:w-auto"
            rightIcon={<ArrowRight />}
          >
            Get started
          </Button>
          <Button href="#services" size="md" variant="glass" className="w-full sm:w-auto">
            See what we offer
          </Button>
        </div>

        {/* verified partners */}
        <p
          className="hero-rise mt-6 inline-flex items-center gap-1.5 text-[13px] font-medium leading-snug text-[#0D121B] sm:text-sm"
          style={{ animationDelay: "0.5s" }}
        >
          <BadgeCheck className="size-4 text-[#0A6CF0]" aria-hidden="true" />
          Powered by verified partner agencies across Nigeria
        </p>

        {/* phones and tablets: the round photos become a tidy row */}
        <ul className="mt-8 flex -space-x-4 lg:hidden" aria-hidden="true">
          {circles.slice(0, 6).map((c, i) => (
            <li
              key={c.src + i}
              className="hero-pop size-[3.25rem] sm:size-14"
              style={{ animationDelay: `${0.4 + i * 0.08}s` }}
            >
              <Ring src={c.src} alt="" />
            </li>
          ))}
        </ul>
      </div>

      <style>{`
        @keyframes hero-rise {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes hero-pop {
          from { opacity: 0; transform: scale(0.6); }
          to   { opacity: 1; transform: scale(1); }
        }
        .hero-rise { animation: hero-rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .hero-pop  { animation: hero-pop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) both; }

        .hero-sticker { filter: url(#hero-sticker-sm); }
        @media (min-width: 640px) {
          .hero-sticker { filter: url(#hero-sticker-lg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-rise, .hero-pop { animation: none; }
        }
      `}</style>
    </section>
  );
}