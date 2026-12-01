"use client";

import Image from "next/image";
import { ArrowRight, CarFront, User, type LucideIcon } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { Button } from "./button";

/**
 * Section 6: Two ways to join (clean version).
 *
 * Same language as the How it works section:
 *   two equal cards  ->  big picture  ->  large two-tone text  ->  one button
 * No paragraph, no bullet list. One short line under each title.
 * Customer card is white, driver card is navy.
 *
 * Uses /group.png and /car2.png (your existing stickers).
 *
 *   npm i gsap lucide-react
 */

// Same die-cut sticker edge as the hero: the outline is stamped 24 times in a
// circle of radius `edge` and merged, so every side gets the same thickness
// with round corners, then a soft drop shadow goes underneath.
const STAMPS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return { cos: Math.cos(a), sin: Math.sin(a) };
});

function StickerFilter({
  id,
  edge,
  color,
  shadow,
  shadowOpacity,
}: {
  id: string;
  edge: number;
  color: string;
  shadow: string;
  shadowOpacity: number;
}) {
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
      <feFlood floodColor={color} />
      <feComposite in2="spread" operator="in" result="edge" />
      <feMerge result="sticker">
        <feMergeNode in="edge" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
      <feDropShadow
        in="sticker"
        dx="0"
        dy="10"
        stdDeviation="7"
        floodColor={shadow}
        floodOpacity={shadowOpacity}
      />
    </filter>
  );
}

// edge thickness: change `edge` (3 = clean, 4 = chunkier)
function StickerFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <StickerFilter id="do-sticker-light" edge={3} color="#C8F54A" shadow="#0D121B" shadowOpacity={0.22} />
        <StickerFilter id="do-sticker-dark" edge={3} color="#FFFFFF" shadow="#000000" shadowOpacity={0.45} />
      </defs>
    </svg>
  );
}

type Path = {
  key: "customer" | "driver";
  label: string;
  icon: LucideIcon;
  title: string;
  sub: string;
  img: string;
  filter: string;
  cta: string;
  href: string;
  soon?: boolean;
};

// customer card: the same three stickers as the hero, arranged the same way
// (house in the middle and tallest, bouncer on the left, car on the right,
// each with its own little tilt)
const skyline = [
  {
    src: "/bouncer2.png",
    alt: "Bouncer",
    box: "left-[8%] bottom-0 z-10 h-[84%] w-[22%]",
    tilt: -4,
  },
  {
    src: "/house2.png",
    alt: "House",
    box: "left-1/2 bottom-0 h-full w-[50%] -translate-x-1/2",
    tilt: 1.5,
  },
  {
    src: "/car3.png",
    alt: "Car",
    box: "right-[2%] bottom-0 z-10 h-[56%] w-[44%]",
    tilt: 4,
  },
];

const paths: Path[] = [
  {
    key: "customer",
    label: "For customers",
    icon: User,
    title: "Book with confidence.",
    sub: "Security, rides and apartments.",
    img: "/group.png",
    filter: "do-sticker-light",
    cta: "Sign up as a customer",
    href: "#get-started",
  },
  {
    key: "driver",
    label: "For drivers & partners",
    icon: CarFront,
    title: "Earn on your schedule.",
    sub: "Drive verified fleet cars.",
    img: "/car2.png",
    filter: "do-sticker-dark",
    cta: "Coming soon",
    href: "#get-started",
    soon: true,
  },
];

function Words({ text, underlineLast = false }: { text: string; underlineLast?: boolean }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span
          key={i}
          className="relative mr-[0.2em] inline-block overflow-hidden pb-[0.12em] pt-[0.06em] -mb-[0.12em] -mt-[0.06em] align-top"
        >
          <span data-word className="relative z-10 inline-block">
            {w}
          </span>
          {underlineLast && i === words.length - 1 && (
            <span
              data-underline
              aria-hidden="true"
              className="absolute bottom-[0.1em] left-0 h-[0.09em] w-full rounded-full bg-[#0A6CF0]"
            />
          )}
        </span>
      ))}
    </>
  );
}

export default function DualOnboarding() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const head = { trigger: el.querySelector("[data-do-header]"), start: "top 80%" };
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
        delay: 0.65,
        scrollTrigger: head,
      });
      gsap.from(el.querySelectorAll("[data-card]"), {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: el.querySelector("[data-grid]"), start: "top 82%" },
      });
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
      id="join"
      ref={root}
      className="relative overflow-hidden bg-gradient-to-b from-[#E3FB9A] to-[#C8F54A] px-3 pb-24 pt-24 text-[#0D121B] sm:px-5 md:pb-28"
    >
      <StickerFilters />
      <div className="mx-auto max-w-6xl">
        <header data-do-header className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-5xl font-bold leading-[0.92] tracking-[-0.07em] md:text-6xl xl:text-7xl">
            <Words text="Two ways to join. Pick yours." underlineLast />
          </h2>
        </header>

        <div
          data-grid
          className="mx-auto mt-14 grid max-w-md gap-5 md:mt-20 lg:max-w-none lg:grid-cols-2 lg:gap-8"
        >
          {paths.map((p) => {
            const dark = p.key === "driver";
            const Icon = p.icon;
            return (
              <article
                key={p.key}
                data-card
                className={`flex flex-col rounded-[32px] p-5 sm:p-7 ${
                  dark ? "bg-[#0D121B] text-white" : "bg-white text-[#0D121B]"
                }`}
              >
                {/* small tag */}
                <div
                  className={`inline-flex w-fit items-center gap-2 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-semibold ${
                    dark ? "bg-white/10" : "bg-[#0D121B]/[0.06]"
                  }`}
                >
                  <span
                    className={`grid size-7 place-items-center rounded-full ${
                      dark ? "bg-[#C8F54A] text-[#0D121B]" : "bg-[#0D121B] text-[#C8F54A]"
                    }`}
                  >
                    <Icon className="size-4" strokeWidth={2.3} aria-hidden="true" />
                  </span>
                  {p.label}
                </div>

                {/* picture, straight on the card */}
                <div className="pointer-events-none relative mt-4 h-60 w-full sm:h-72">
                  {dark ? (
                    <div className="absolute inset-0 -rotate-3">
                      <Image
                        src={p.img}
                        alt=""
                        fill
                        quality={100}
                        sizes="(min-width: 1024px) 480px, 90vw"
                        className="select-none object-contain object-center"
                        style={{ filter: `url(#${p.filter})` }}
                      />
                    </div>
                  ) : (
                    skyline.map((k) => (
                      <div key={k.src} className={`absolute ${k.box}`}>
                        <div
                          className="relative size-full"
                          style={{ transform: `rotate(${k.tilt}deg)`, transformOrigin: "50% 100%" }}
                        >
                          <Image
                            src={k.src}
                            alt={k.alt}
                            fill
                            quality={100}
                            sizes="(min-width: 1024px) 240px, 40vw"
                            className="select-none object-contain object-bottom"
                            style={{ filter: `url(#${p.filter})` }}
                          />
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* large text */}
                <h3 className="mt-6 text-[32px] font-semibold leading-[1.02] tracking-[-0.05em] sm:text-4xl">
                  {p.title}
                  <span className={`block ${dark ? "text-white/45" : "text-[#0D121B]/40"}`}>
                    {p.sub}
                  </span>
                </h3>

                {p.soon ? (
                  <Button
                    size="lg"
                    variant="primary"
                    disabled
                    className="mt-7 w-full"
                  >
                    {p.cta}
                  </Button>
                ) : (
                  <Button
                    href={p.href}
                    size="lg"
                    variant={dark ? "primary" : "dark"}
                    className="mt-7 w-full"
                    rightIcon={<ArrowRight />}
                  >
                    {p.cta}
                  </Button>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}