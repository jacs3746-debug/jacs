// import Image from "next/image"; // back on when real photos arrive
import Link from "next/link";
import { kindMeta, priceLabel, type Listing } from "@/lib/listings";

/* Soft "mesh" gradients: a dark-ish base plus three blurred colour patches from the same family.
   Muted on purpose, so the chips and text do the talking. */
type Palette = { base: string; a: string; b: string; c: string };

const palettes: Record<"guard" | "car" | "home", Palette[]> = {
  guard: [
    { base: "#0B1226", a: "#1D3A8F", b: "#3A63D8", c: "#14234F" }, // navy
    { base: "#101426", a: "#2A2F7A", b: "#5560C9", c: "#1A1D45" }, // indigo
    { base: "#0B1A22", a: "#12525F", b: "#2B8A94", c: "#0E2C36" }, // slate teal
  ],
  car: [
    { base: "#0A4FB8", a: "#2F86F5", b: "#7FB6FF", c: "#083A8C" }, // JACS blue
    { base: "#1B4FC4", a: "#4C7DF0", b: "#8FA9F5", c: "#14358F" }, // cobalt
    { base: "#0B5C85", a: "#1E8FB8", b: "#6EC6DC", c: "#0A3F5E" }, // ocean
  ],
  home: [
    { base: "#B45A3C", a: "#E08A5B", b: "#F0B48A", c: "#7C3A33" }, // terracotta
    { base: "#1F6F5C", a: "#3FA58C", b: "#8FD3BC", c: "#14493F" }, // sage
    { base: "#7A5C2E", a: "#C79A4B", b: "#E8CC8E", c: "#4A381C" }, // sand
  ],
};

// where the three patches sit: [x y] for a, b, c
const layouts = [
  [["20%", "15%"], ["85%", "35%"], ["50%", "105%"]],
  [["80%", "10%"], ["15%", "50%"], ["75%", "105%"]],
  [["50%", "0%"], ["8%", "85%"], ["95%", "65%"]],
];

// fine grain over the gradient: keeps it from banding and gives it that shader look
const grain = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

function hash(v: string | number) {
  let h = 0;
  for (const c of String(v)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

function artFor(item: Listing) {
  const t = `${item.kind} ${kindMeta[item.kind].label}`.toLowerCase();
  const family = /bounc|secur|guard/.test(t) ? "guard" : /car|ride|vehicle/.test(t) ? "car" : "home";
  const h = hash(item.id);
  const pal = palettes[family][h % palettes[family].length];
  const [pa, pb, pc] = layouts[Math.floor(h / 5) % layouts.length];
  const background = [
    `radial-gradient(80% 60% at ${pa[0]} ${pa[1]}, ${pal.a} 0%, transparent 100%)`,
    `radial-gradient(75% 60% at ${pb[0]} ${pb[1]}, ${pal.b} 0%, transparent 100%)`,
    `radial-gradient(90% 70% at ${pc[0]} ${pc[1]}, ${pal.c} 0%, transparent 100%)`,
    pal.base,
  ].join(", ");
  return { background };
}

/**
 * Portrait card. Everything sits on the photo: two small chips on top, and at the
 * bottom the rating and the title over a dark gradient. The price is a slanted tag (dark, white edge, like a
 * sticker) that sits right on the bottom edge of the card, half on the photo and half off it.
 * The tag straightens on hover.
 *
 * No photos yet: every card is a soft mesh gradient instead. The colours follow the service (security = navy,
 * indigo and slate teal, cars = blues, apartments = terracotta, sage and sand) and each listing picks its own
 * palette and layout from its id, so a rail never looks repeated but a card never changes between renders.
 * To bring photos back: un-comment the import and the <Image> below. The gradient layer can stay as the
 * loading colour behind it.
 *
 * All text is font-medium. Phone cards are narrow (about 155px), so text starts small there (13px title,
 * 11px tag and rating, 10px chips) and steps up from the sm breakpoint.
 */
export default function StoryCard({ item, priority = false }: { item: Listing; priority?: boolean }) {
  void priority; // used again by <Image> when photos return
  const art = artFor(item);
  return (
    <article className="pb-4">
      <Link
        href={`/app/${item.kind}/${item.id}`}
        className="group relative block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F1F6FD]"
      >
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#DCEBFF]">
          {/* the gradient "photo" */}
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-transform duration-500 group-hover:scale-[1.04]"
            style={{ background: art.background }}
          >
            <span className="absolute inset-0 opacity-[0.14] mix-blend-soft-light" style={{ backgroundImage: grain }} />
          </div>

          {/* real photo, for later:
          <Image
            src={item.image}
            alt=""
            fill
            priority={priority}
            sizes="(max-width: 640px) 45vw, (max-width: 1280px) 25vw, 220px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          */}

          <span className="absolute left-1.5 top-1.5 rounded-full bg-[#C8F54A] px-2 py-[5px] text-[10px] font-medium leading-none text-[#0D121B] sm:left-2 sm:top-2 sm:px-2.5 sm:py-1 sm:text-[11px]">
            {kindMeta[item.kind].label}
          </span>
          <span className="absolute right-1.5 top-1.5 max-w-[52%] truncate rounded-full bg-white px-2 py-[5px] text-[10px] font-medium leading-none text-[#0D121B] sm:right-2 sm:top-2 sm:px-2.5 sm:py-1 sm:text-[11px]">
            {item.city}
          </span>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D121B]/80 via-[#0D121B]/40 to-transparent px-2.5 pb-5 pt-12 sm:px-3 sm:pb-6 sm:pt-16">
            <p
              className="mb-1 text-[11px] font-medium leading-none text-[#C8F54A] sm:text-[12px]"
              aria-label={`Rated ${item.rating.toFixed(1)} out of 5`}
            >
              ★ {item.rating.toFixed(1)}
            </p>
            <p className="line-clamp-2 text-[13px] font-medium leading-tight tracking-[-0.01em] text-white sm:text-[15px] lg:text-base">
              {item.title}
            </p>
          </div>
        </div>

        {/* the price: a slanted tag sitting on the bottom edge of the card (outside the photo's clip) */}
        <span className="absolute bottom-0 left-1/2 inline-flex max-w-[calc(100%-1rem)] -translate-x-1/2 translate-y-1/2 -rotate-3 items-center rounded-full bg-[#0D121B] px-2.5 py-1.5 text-[11px] font-medium leading-none text-white ring-2 ring-white sm:px-3 sm:text-[12px] transition-transform duration-300 group-hover:rotate-0">
          <span className="truncate">{priceLabel(item)}</span>
        </span>
      </Link>
    </article>
  );
}