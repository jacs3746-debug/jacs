"use client";

import Image from "next/image";
import { CarFront, ShieldCheck, Warehouse, type LucideIcon } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

/**
 * Circular photos around the hero text (replaces HeroStickers).
 *
 * Eight round photos of bouncers, houses and cars sit around the headline,
 * four on phones (the corners) and all eight from md up. Each has a small
 * ink badge with a lime icon so you can tell the service at a glance.
 *
 * Animation (GSAP ScrollTrigger, like the sticker one it replaces):
 *   - on load: the circles pop in, one after another, in a random order
 *   - idle: each one floats gently
 *   - on scroll: the circles drift outward and up at different speeds
 *     while the hero scrolls away, and the hero text eases up a little
 *   - reduced motion: no pop, no float, no drift
 *
 * It finds the hero text through `[data-hero-content]` in the same section,
 * so keep that attribute on the text block. This also replaces the old
 * HeroScrollFx, so remove that import.
 *
 * The photos are the ones already in your project. Swap any `src` freely.
 *
 *   npm i gsap lucide-react
 */

type Kind = "bouncer" | "car" | "house";

const kindIcon: Record<Kind, LucideIcon> = {
  bouncer: ShieldCheck,
  car: CarFront,
  house: Warehouse,
};

type Circle = {
  src: string;
  kind: Kind;
  pos: string; // where it sits (mobile first, then md and up)
  size: string; // how big it is at each breakpoint
  focus?: string; // object-position of the photo
  dx: number; // scroll drift in px: negative = left, positive = right
  dy: number; // scroll drift in px: negative = up
  delay: string; // float offset
};

const circles: Circle[] = [
  // top row
  { src: "/bb.jpg", kind: "bouncer", pos: "left-[5%] top-[12%] md:left-[6%] md:top-[22%]", size: "size-14 sm:size-16 md:size-24 lg:size-32", focus: "50% 30%", dx: -60, dy: -90, delay: "0s" },
  { src: "/house5.PNG", kind: "house", pos: "hidden md:block md:left-[26%] md:top-[11%]", size: "md:size-20 lg:size-24", dx: -30, dy: -130, delay: "0.8s" },
  { src: "/car4.PNG", kind: "car", pos: "hidden md:block md:right-[26%] md:top-[10%]", size: "md:size-24 lg:size-28", dx: 30, dy: -120, delay: "1.4s" },
  { src: "/b.jpg", kind: "bouncer", pos: "right-[6%] top-[14%] md:right-[7%] md:top-[24%]", size: "size-14 sm:size-16 md:size-20 lg:size-28", focus: "50% 30%", dx: 60, dy: -80, delay: "0.4s" },

  // bottom row
  { src: "/kokopee/img-6.png", kind: "car", pos: "left-[7%] bottom-[9%] md:left-[5%] md:bottom-[22%]", size: "size-14 sm:size-16 md:size-20 lg:size-28", focus: "50% 60%", dx: -50, dy: 40, delay: "1s" },
  { src: "/kokopee/img-12.webp", kind: "house", pos: "hidden md:block md:left-[27%] md:bottom-[8%]", size: "md:size-24 lg:size-32", dx: -30, dy: 60, delay: "0.2s" },
  { src: "/kokopee/img-1.png", kind: "bouncer", pos: "hidden md:block md:right-[27%] md:bottom-[8%]", size: "md:size-20 lg:size-28", focus: "40% 35%", dx: 30, dy: 55, delay: "1.2s" },
  { src: "/kokopee/img-3.png", kind: "house", pos: "right-[5%] bottom-[11%] md:right-[6%] md:bottom-[23%]", size: "size-14 sm:size-16 md:size-24 lg:size-32", dx: 55, dy: 45, delay: "0.6s" },
];

export default function HeroCircles() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const section = el?.parentElement;
    if (!el || !section) return;

    const content = section.querySelector("[data-hero-content]");
    const scrub = {
      trigger: section,
      start: "top top",
      end: "bottom top",
      scrub: 0.6,
    };

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // pop in on load
      gsap.from(el.querySelectorAll("[data-pop]"), {
        scale: 0.3,
        opacity: 0,
        duration: 1,
        ease: "back.out(1.6)",
        stagger: { each: 0.08, from: "random" },
        delay: 0.25,
      });

      // drift outward on scroll, each at its own speed
      el.querySelectorAll<HTMLElement>("[data-circle]").forEach((c) => {
        gsap.to(c, {
          x: Number(c.dataset.dx),
          y: Number(c.dataset.dy),
          ease: "none",
          scrollTrigger: scrub,
        });
      });

      // the text eases up while the hero scrolls away
      if (content) {
        gsap.to(content, { y: -40, opacity: 0.5, ease: "none", scrollTrigger: scrub });
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={root} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1]">
      {circles.map((c, i) => {
        const Icon = kindIcon[c.kind];
        return (
          <div
            key={i}
            data-circle
            data-dx={c.dx}
            data-dy={c.dy}
            className={`absolute ${c.pos}`}
          >
            <div className="hc-float" style={{ animationDelay: c.delay }}>
              <div data-pop className={`relative ${c.size}`}>
                <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-sky-100 to-white shadow-[0_14px_30px_-10px_rgba(6,40,110,0.55)] sm:border-[3px]">
                  <Image
                    src={c.src}
                    alt=""
                    fill
                    sizes="132px"
                    className="select-none object-cover"
                    style={{ objectPosition: c.focus ?? "50% 50%" }}
                  />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full border-2 border-white bg-[#0D121B] text-[#C8F54A] sm:size-6 lg:size-7">
                  <Icon className="size-2.5 sm:size-3 lg:size-3.5" strokeWidth={2.4} />
                </span>
              </div>
            </div>
          </div>
        );
      })}

      <style>{`
        @keyframes hc-float {
          0%, 100% { transform: translateY(0); }
          50%      { transform: translateY(-8px); }
        }
        .hc-float { animation: hc-float 6s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .hc-float { animation: none; }
        }
      `}</style>
    </div>
  );
}
