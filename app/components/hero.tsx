import Image from "next/image";
import { BadgeCheck } from "lucide-react";
import { Button } from "./button";
import HeroScrollFx from "./heroScrollFx";

/**
 * JACS hero (wall redesign)
 *
 * Inspired by the Inkfolk reference: the whole section is a wall of tiles that fades out behind the text.
 *  - THE WALL: columns of tiles (photos, plus colour tiles holding our sticker cut-outs). Every tile wears
 *    the same white die-cut edge as the stickers. Columns drift slowly, up and down in turn, so the wall
 *    is alive but never loud. The middle of the wall is BLURRED (three stacked blur layers, each masked
 *    to a smaller oval), so the tiles stay in colour and sharp at the edges and melt into soft colour behind
 *    the text. A thin blue tint over the very centre keeps the white text readable.
 *  - THE CENTRE (as before): the sticker skyline (house, bouncer, car), the headline, one line of text,
 *    the two buttons, and the verified-partners line.
 *
 * Swap photos in `photos`, stickers in `stickers`, drift speed in COLUMN_SECONDS.
 * Scroll behaviour (pin + staggered exit) still comes from heroScrollFx.tsx: it looks for
 * data-hero-content and data-hero-sticker (every wall column carries that).
 *
 * Sticker edge on the skyline: drawn by an SVG filter (StickerFilters). Thicker or thinner: change `edge`.
 * How close the stickers sit to the headline: the negative margin on the <h1>.
 */

/* ------------------------------------------------------------------ */
/* the skyline that stands on the headline (unchanged)                  */
/* ------------------------------------------------------------------ */

const skyline = [
  { src: "/bouncer2.png", alt: "Bouncer with arms crossed", box: "left-[16%] bottom-0 z-10 h-full w-[15%]", tilt: -4, delay: "0.15s" },
  { src: "/house2.png", alt: "Modern house", box: "left-1/2 bottom-0 h-[86%] w-[46%] -translate-x-1/2", tilt: 1.5, delay: "0s" },
  { src: "/car3.png", alt: "Black sedan", box: "right-[2%] bottom-0 z-10 h-[52%] w-[40%]", tilt: 4, delay: "0.3s" },
];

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
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* the wall                                                             */
/* ------------------------------------------------------------------ */

const photos = [
  { src: "/security/s2.jpg", alt: "Bouncer" },
  { src: "/apartment/a1.jpg", alt: "Apartment" },
  { src: "/cars/c1.jpg", alt: "Car" },
  { src: "/apartment/a2.jpg", alt: "House" },
  { src: "/cars/c10.jpg", alt: "Car" },
  { src: "/security/s3.jpg", alt: "Bouncer" },
  { src: "/apartment/a9.jpg", alt: "Apartment" },
  { src: "/security/s7.jpg", alt: "Bouncer" },
];

// our cut-outs, shown on colour tiles so the wall carries the brand
const stickers = [
  { src: "/bouncer2.png", alt: "Bouncer" },
  { src: "/house2.png", alt: "House" },
  { src: "/car3.png", alt: "Car" },
];
const stickerBg = ["bg-[#C8F54A]", "bg-white", "bg-[#DCEBFF]", "bg-[#0D121B]"];
const ratios = ["aspect-square", "aspect-[4/5]", "aspect-[5/6]", "aspect-square", "aspect-[4/5]"];
const tilts = [-1.5, 1, 0, 1.5, -1, 0];

type Tile = { src: string; alt: string; sticker: boolean; bg: string; ratio: string; tilt: number };

/** The same wall every time (no randomness), so server and browser always agree. */
function makeColumn(c: number): Tile[] {
  return Array.from({ length: 6 }, (_, k) => {
    const n = c * 7 + k * 3;
    const isSticker = (c + k * 2) % 5 === 0;
    const pic = isSticker ? stickers[n % 3] : photos[n % 8];
    return { ...pic, sticker: isSticker, bg: stickerBg[n % 4], ratio: ratios[n % 5], tilt: tilts[(c + k) % 6] };
  });
}

const COLUMNS = 11;
const columns = Array.from({ length: COLUMNS }, (_, c) => makeColumn(c));
const COLUMN_SECONDS = [74, 58, 88, 64, 80, 70, 92, 60, 84, 66, 76]; // one lap, per column

// how many columns show at each width (the rest are not even drawn): centre ones always, outer ones as space allows
const showFrom = (c: number) => {
  const d = Math.abs(c - (COLUMNS - 1) / 2);
  if (d <= 2) return "";
  if (d <= 3) return "hidden md:block";
  if (d <= 4) return "hidden lg:block";
  return "hidden min-[1700px]:block";
};

function TileCard({ t }: { t: Tile }) {
  return (
    <div
      className={`relative w-full ${t.ratio} rounded-[22px] bg-white p-[3px] shadow-[0_6px_16px_-6px_rgba(6,40,112,0.4)]`}
      style={{ transform: `rotate(${t.tilt}deg)` }}
    >
      <div className={`relative size-full overflow-hidden rounded-[19px] ${t.sticker ? t.bg : "bg-[#DCEBFF]"}`}>
        <Image
          src={t.src}
          alt=""
          fill
          quality={75}
          sizes="160px"
          className={t.sticker ? "select-none object-contain p-2.5" : "select-none object-cover"}
        />
      </div>
    </div>
  );
}

function Wall() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 flex justify-center gap-3 overflow-hidden">
      {columns.map((tiles, c) => {
        const down = c % 2 === 1;
        return (
          // outer = scroll exit (GSAP), middle = entrance fade, inner = the slow drift
          <div key={c} data-hero-sticker className={`w-[28vw] shrink-0 sm:w-[120px] lg:w-[136px] xl:w-[152px] ${showFrom(c)}`}>
            <div className="hero-wall-in h-full" style={{ animationDelay: `${0.1 + Math.abs(c - 5) * 0.07}s` }}>
              <div
                className={`hero-wall-track ${down ? "hero-wall-down" : ""}`}
                style={{ animationDuration: `${COLUMN_SECONDS[c]}s`, animationDelay: `-${(c * 13) % 40}s` }}
              >
                {/* the list twice, so the loop has no seam */}
                {[0, 1].map((rep) => (
                  <div key={rep} className="flex flex-col gap-3 pb-3">
                    {tiles.map((t, k) => (
                      <TileCard key={k} t={t} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* the centre                                                           */
/* ------------------------------------------------------------------ */

/** Blur strength and the oval it covers. Make `px` bigger for a softer centre, or widen the oval for more of it. */
const BLUR_LAYERS = [
  { px: 4, mask: "radial-gradient(ellipse 78% 84% at 50% 50%, #000 0%, #000 30%, transparent 100%)" },
  { px: 10, mask: "radial-gradient(ellipse 60% 68% at 50% 50%, #000 0%, #000 38%, transparent 100%)" },
  { px: 18, mask: "radial-gradient(ellipse 42% 52% at 50% 50%, #000 0%, #000 45%, transparent 100%)" },
];

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative isolate flex h-screen max-h-[900px] min-h-screen w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#0A6CF0] via-[#1E8BFF] to-[#8CCBFF] px-4 pb-20 pt-28 text-white sm:px-5 sm:pt-32 md:pb-28"
    >
      <Wall />

      {/* progressive blur: three layers, each blurrier and over a smaller oval than the last */}
      {BLUR_LAYERS.map((l, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-[5]"
          style={{
            backdropFilter: `blur(${l.px}px)`,
            WebkitBackdropFilter: `blur(${l.px}px)`,
            maskImage: l.mask,
            WebkitMaskImage: l.mask,
          }}
        />
      ))}
      {/* a light blue tint over the very centre, only so the white text stays easy to read */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-[5] bg-[radial-gradient(ellipse_46%_52%_at_50%_50%,rgba(10,108,240,0.42)_0%,rgba(10,108,240,0.22)_55%,rgba(10,108,240,0)_100%)]"
      />
      {/* keeps the navbar readable, and melts into the next section at the bottom */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-[5] h-40 bg-gradient-to-b from-[#0A6CF0]/80 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-44 bg-gradient-to-t from-[#8CCBFF] via-[#8CCBFF]/70 to-transparent" />

      <StickerFilters />
      <HeroScrollFx />

      <div data-hero-content className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
        {/* the skyline: house, bouncer and car as stickers, standing on the headline */}
        <div className="relative z-0 w-[min(34rem,92%)]">
          <div className="relative h-[9.5rem] sm:h-[12rem] md:h-[14rem]">
            {skyline.map((s) => (
              <div key={s.src} className={`absolute ${s.box}`}>
                <div className="hero-rise size-full" style={{ animationDelay: s.delay }}>
                  <div className="relative size-full" style={{ transform: `rotate(${s.tilt}deg)`, transformOrigin: "50% 100%" }}>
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
          Hire a trusted bouncer, find a house that fits, or pick out your next car. Talk to JACS and we handle the rest.
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Button href="#get-started" size="md" variant="primary" className="w-full sm:w-auto" rightIcon={<ArrowRight />}>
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
      </div>

      <style>{`
        @keyframes hero-rise {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes hero-wall-in {
          from { opacity: 0; transform: scale(0.94); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes hero-wall-up   { from { transform: translateY(0); }    to { transform: translateY(-50%); } }
        @keyframes hero-wall-down { from { transform: translateY(-50%); } to { transform: translateY(0); } }

        .hero-rise { animation: hero-rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .hero-wall-in { animation: hero-wall-in 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .hero-wall-track { animation: hero-wall-up 70s linear infinite; will-change: transform; }
        .hero-wall-down { animation-name: hero-wall-down; }

        .hero-sticker { filter: url(#hero-sticker-sm); }
        @media (min-width: 640px) {
          .hero-sticker { filter: url(#hero-sticker-lg); }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero-rise, .hero-wall-in, .hero-wall-track { animation: none; }
        }
      `}</style>
    </section>
  );
}