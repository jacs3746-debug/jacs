"use client";

import Image from "next/image";
import { useId } from "react";
import { themeKeyFor, type ThemeKey } from "./discover-bar";
import type { Kind } from "./listings";

/**
 * The three hero cut-outs (house, bouncer, car) as stickers that stand on top of the search bar.
 *  - "Any service": all three stand together, exactly like the hero page
 *  - pick a service: that sticker slides to the middle and grows, the other two sink and fade
 * Same white die-cut edge as the hero (SVG filter, nothing to install), with a much softer shadow.
 * Tweak the layouts in `stickers` (left / width / height are % of the sticker area).
 */

type Slot = { left: string; width: string; height: string };

const stickers: { key: ThemeKey; src: string; tilt: number; z: number; all: Slot; solo: Slot }[] = [
  { key: "guard", src: "/bouncer2.png", tilt: -4, z: 2, all: { left: "16%", width: "15%", height: "100%" }, solo: { left: "36%", width: "28%", height: "100%" } },
  { key: "home", src: "/house2.png", tilt: 1.5, z: 1, all: { left: "27%", width: "46%", height: "86%" }, solo: { left: "20%", width: "60%", height: "100%" } },
  { key: "car", src: "/car3.png", tilt: 4, z: 2, all: { left: "58%", width: "40%", height: "52%" }, solo: { left: "16%", width: "68%", height: "72%" } },
];

// even white edge: the outline is stamped 24 times around a circle (radius `edge`) and merged
const EDGE = 2;
const STAMPS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return { cos: Math.cos(a), sin: Math.sin(a) };
});

function StickerFilter({ id }: { id: string }) {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="125%" colorInterpolationFilters="sRGB">
          {STAMPS.map((s, i) => (
            <feOffset key={i} in="SourceAlpha" dx={s.cos * EDGE} dy={s.sin * EDGE} result={`o${i}`} />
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
          <feDropShadow in="sticker" dx="0" dy="2" stdDeviation="2" floodColor="#062870" floodOpacity="0.22" />
        </filter>
      </defs>
    </svg>
  );
}

const slide = "cubic-bezier(0.22, 1, 0.36, 1)";
const spring = "cubic-bezier(0.34, 1.56, 0.64, 1)";

export default function ServiceStickers({ service }: { service: "" | Kind }) {
  const picked = service ? themeKeyFor(service) : null;
  const fid = `svc-${useId().replace(/:/g, "")}`; // one filter per copy, so the desktop and phone copies never clash

  return (
    <div aria-hidden="true" className="relative size-full">
      <StickerFilter id={fid} />
      {stickers.map((s, i) => {
        const isPicked = picked === s.key;
        const hidden = picked !== null && !isPicked;
        const slot = isPicked ? s.solo : s.all;
        return (
          <div
            key={s.key}
            className="svc-slot absolute bottom-0"
            style={{
              left: slot.left,
              width: slot.width,
              height: slot.height,
              zIndex: isPicked ? 3 : s.z,
              opacity: hidden ? 0 : 1,
              transform: hidden ? "translateY(14px) scale(0.85)" : "none",
              transformOrigin: "50% 100%",
              transition: `left 0.55s ${slide}, width 0.55s ${slide}, height 0.55s ${slide}, opacity 0.3s ease, transform 0.5s ${spring}`,
            }}
          >
            <div className="svc-rise size-full" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="relative size-full" style={{ transform: `rotate(${s.tilt}deg)`, transformOrigin: "50% 100%" }}>
                <Image
                  src={s.src}
                  alt=""
                  fill
                  priority
                  quality={100}
                  sizes="240px"
                  style={{ filter: `url(#${fid})` }}
                  className="select-none object-contain object-bottom"
                />
              </div>
            </div>
          </div>
        );
      })}

      <style>{`
        @keyframes svc-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
        .svc-rise { animation: svc-rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) {
          .svc-rise { animation: none; }
          .svc-slot { transition: none !important; }
        }
      `}</style>
    </div>
  );
}