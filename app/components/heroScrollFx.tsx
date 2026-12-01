"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/**
 * Scroll hand-off between the hero and the services section.
 *
 * Desktop (1024px+): the hero pins to the screen and the services section
 * slides up OVER it like a curtain. While that happens the hero text eases
 * back and the four stickers leave one after another (staggered).
 * Phones/tablets: no pinning, just a light fade of the hero text.
 * Reduced motion: nothing runs.
 *
 * Needs on the hero: id="hero", data-hero-content on the centre column,
 * data-hero-sticker on each sticker spot. Renders nothing itself.
 *   npm i gsap
 */

// where each sticker goes as the next section covers the hero
// order matches the spots in hero-stickers.tsx:
// mid-left, mid-right, bottom-left, bottom-right
const exits = [
  { x: -90, y: -70, rotate: -12 },
  { x: 90, y: -50, rotate: 12 },
  { x: -40, y: 150, rotate: -8 },
  { x: 60, y: 170, rotate: 8 },
];

export default function HeroScrollFx() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const hero = document.getElementById("hero");
    if (!hero) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        desktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        mobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      (ctx) => {
        const { desktop } = ctx.conditions as { desktop: boolean };
        const content = hero.querySelector("[data-hero-content]");
        const stickers = gsap.utils.toArray<HTMLElement>("[data-hero-sticker]", hero);

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: desktop
            ? {
                trigger: hero,
                start: "bottom bottom",
                end: () => "+=" + window.innerHeight,
                scrub: true,
                pin: true,
                pinSpacing: false,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              }
            : {
                trigger: hero,
                start: "top top",
                end: "bottom top",
                scrub: true,
              },
        });

        if (content) {
          tl.to(content, { y: desktop ? -50 : -30, scale: 0.95, opacity: 0.35 }, 0);
        }
        // staggered exit: each sticker starts a little after the one before
        stickers.forEach((el, i) => {
          const e = exits[i % exits.length];
          tl.to(el, { ...e, opacity: 0.2 }, i * 0.08);
        });
      },
    );

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);

  return null;
}