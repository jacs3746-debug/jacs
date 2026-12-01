"use client";

import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { Button } from "./button";

/**
 * Section 9: final call to action (compact).
 *
 * The page ends where it began: the hero's blue, the stickers back again,
 * standing on the line where the navy footer (gallery + links) starts.
 * Kept short on purpose: two-line headline, two buttons, one row of
 * reassurances, so the footer is visible right below.
 *
 *  - lime "sticker tape" strip scrolling across the top edge
 *  - headline lights up word by word as you scroll into it
 *  - two buttons, each with one line saying why it is for you
 *    (they lean slightly toward your cursor)
 *  - hover Start Browsing and the stickers hop; hover Apply as Driver and the
 *    car drives forward
 *  - stickers drop in when the section arrives, then drift gently
 *
 * id="get-started": every "Get started" button on the page scrolls here.
 *
 * PLACEHOLDER links to replace: #browse and #join (your real sign-up / apply
 * pages).
 *
 *   npm i gsap
 */

const edge = (c: string) =>
  [
    `drop-shadow(4px 0 0 ${c})`,
    `drop-shadow(-4px 0 0 ${c})`,
    `drop-shadow(0 4px 0 ${c})`,
    `drop-shadow(0 -4px 0 ${c})`,
  ].join(" ");

const headline = [
  { w: "Ready" },
  { w: "to" },
  { w: "experience" },
  { w: "seamless" },
  { w: "booking", accent: true },
  { w: "and" },
  { w: "security?", accent: true },
];

const assurances = [
  "No sign-up needed to browse",
  "Vetted personnel",
  "Insured vehicles & stays",
  "Secure payments",
];

const tape = ["Security", "Rides", "Stays", "Vetted", "Insured", "Secure payments"];

type Hover = null | "browse" | "driver";


function Sticker({
  src,
  alt,
  pos,
  tilt,
  hoverClass,
  floatSec,
  floatDelay,
}: {
  src: string;
  alt: string;
  pos: string;
  tilt: number;
  hoverClass: string;
  floatSec: number;
  floatDelay: number;
}) {
  return (
    <div data-drop className={`absolute ${pos}`}>
      <div
        className="cta-float h-full w-full"
        style={{ animationDuration: `${floatSec}s`, animationDelay: `${floatDelay}s` }}
      >
        <div
          className={`h-full w-full transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${hoverClass}`}
        >
          {/* Ensure this container has a defined width and height (e.g., w-[100px] h-[100px]) where you use <Sticker /> */}
          <div className="relative h-full w-full" style={{ transform: `rotate(${tilt}deg)` }}>
            <Image
              src={src}
              alt={alt}
              fill
              quality={100} // Fixed: pass a number, not a string
              sizes="(max-width: 768px) 100px, 150px" // Adjusted to give browser proper hints
              unoptimized // Optional: bypasses Next.js compression if it's already a crisp asset/SVG
              className="select-none object-contain object-bottom"
              style={{ filter: edge("#FFFFFF") }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
export default function FinalCta() {
  const root = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<Hover>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // headline lights up word by word as you scroll into it
      gsap.fromTo(
        el.querySelectorAll("[data-rw]"),
        { opacity: 0.22 },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.12,
          scrollTrigger: {
            trigger: el.querySelector("[data-headline]"),
            start: "top 85%",
            end: "bottom 60%",
            scrub: true,
          },
        },
      );

      // stickers drop in, one after another
      gsap.from(el.querySelectorAll("[data-drop]"), {
        y: -140,
        rotate: (i) => [-14, 12, -10][i % 3],
        opacity: 0,
        duration: 1.1,
        ease: "back.out(1.6)",
        stagger: 0.16,
        scrollTrigger: { trigger: el, start: "top 60%" },
      });

      gsap.from(el.querySelectorAll("[data-rise]"), {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: el.querySelector("[data-buttons]"), start: "top 92%" },
      });
    });

    // buttons lean toward the cursor (mouse only)
    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const cleanups: Array<() => void> = [];
      el.querySelectorAll<HTMLElement>("[data-magnet]").forEach((m) => {
        const xTo = gsap.quickTo(m, "x", { duration: 0.4, ease: "power3" });
        const yTo = gsap.quickTo(m, "y", { duration: 0.4, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = m.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          xTo(gsap.utils.clamp(-10, 10, dx * 0.2));
          yTo(gsap.utils.clamp(-8, 8, dy * 0.25));
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };
        m.addEventListener("pointermove", move);
        m.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          m.removeEventListener("pointermove", move);
          m.removeEventListener("pointerleave", leave);
        });
      });
      return () => cleanups.forEach((c) => c());
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    return () => {
      window.removeEventListener("load", refresh);
      mm.revert();
    };
  }, []);

  const hop = hover === "browse" ? "-translate-y-3" : "";

  return (
    <section
      id="get-started"
      ref={root}
      className="relative z-10 overflow-x-clip bg-gradient-to-b from-[#0A6CF0] to-[#0A56C4] text-white"
    >
      {/* sticker tape across the top edge */}
      <div
        aria-hidden="true"
        className="absolute inset-x-[-5%] top-0 z-20 -translate-y-1/2 -rotate-1 overflow-hidden bg-[#C8F54A] py-2.5 text-[#0D121B]"
      >
        <div className="cta-marquee flex w-max items-center whitespace-nowrap text-base font-bold tracking-[-0.03em] md:text-lg">
          {[...tape, ...tape, ...tape, ...tape].map((t, i) => (
            <span key={i} className="flex items-center">
              <span className="px-6">{t}</span>
              <span className="text-base">&#10022;</span>
            </span>
          ))}
        </div>
      </div>

      {/* stickers: big screens, standing on the footer line */}
      <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-[1400px] -translate-x-1/2 xl:block">
        <Sticker
          src="/bouncer.png"
          alt="Bouncer with arms crossed"
          pos="bottom-0 left-[3%] h-[16.5rem] w-[20.5rem]"
          tilt={-4}
          hoverClass={hover === "browse" ? "-translate-y-3 -rotate-2" : ""}
          floatSec={7}
          floatDelay={0}
        />
        <Sticker
          src="/house.png"
          alt="House"
          pos="right-[2%] top-[12%] h-[6.5rem] w-[10.5rem]"
          tilt={5}
          hoverClass={hover === "browse" ? "-translate-y-3 rotate-3" : ""}
          floatSec={8}
          floatDelay={-2}
        />
        <Sticker
          src="/car5.png"
          alt="Car"
          pos="bottom-0 right-[3%] h-[8.5rem] w-[17rem]"
          tilt={-2}
          hoverClass={hover === "driver" ? "-translate-x-8 -rotate-2" : hop}
          floatSec={6}
          floatDelay={-4}
        />
      </div>

      <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-24 text-center md:pb-20 md:pt-28">
        <h2
          data-headline
          className="mx-auto max-w-4xl text-balance text-[2.1rem] font-bold leading-[0.95] tracking-[-0.07em] sm:text-5xl md:text-[3.5rem] xl:text-[4.25rem]"
        >
          {headline.map((h, i) => (
            <span
              key={i}
              data-rw
              className={`mr-[0.2em] inline-block ${h.accent ? "text-[#C8F54A]" : ""}`}
            >
              {h.w}
            </span>
          ))}
        </h2>

        <div
          data-buttons
          className="mx-auto mt-8 flex max-w-xl flex-col items-center justify-center gap-5 sm:flex-row sm:items-start sm:gap-5"
        >
          <div data-rise className="flex w-full flex-col items-center gap-2 sm:w-auto">
            <div data-magnet className="w-full sm:w-auto">
              <Button
                href="#browse"
                size="lg"
                variant="primary"
                className="w-full !px-7 !text-[16px] sm:w-auto"
                rightIcon={<ArrowRight />}
                onMouseEnter={() => setHover("browse")}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover("browse")}
                onBlur={() => setHover(null)}
              >
                Start Browsing
              </Button>
            </div>
            <span className="text-sm span-content tracking-[0.02em] text-white/70">Free, no account needed</span>
          </div>

          <div data-rise className="flex w-full flex-col items-center gap-2 sm:w-auto">
            <div data-magnet className="w-full sm:w-auto">
              <Button
                href="#join"
                size="lg"
                variant="glass"
                className="w-full !px-7 !text-[16px] sm:w-auto"
                onMouseEnter={() => setHover("driver")}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover("driver")}
                onBlur={() => setHover(null)}
              >
                Apply as Driver
              </Button>
            </div>
            <span className="text-sm span-content tracking-[0.02em] text-white/70">Flexible schedules, competitive payouts</span>
          </div>
        </div>

        <ul
          data-rise
          className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-6 gap-y-2.5"
        >
          {assurances.map((a) => (
            <li key={a} className="flex items-center gap-2 text-[14px] font-medium text-white/90">
              <span className="grid size-[1.125rem] shrink-0 place-items-center rounded-full bg-[#C8F54A] text-[#0D121B]">
                <Check className="size-2.5" strokeWidth={3.5} aria-hidden="true" />
              </span>
              {a}
            </li>
          ))}
        </ul>

        {/* stickers for phones and tablets */}
        <div className="pointer-events-none mx-auto mt-10 flex h-60 max-w-xs items-end justify-center -space-x-4 xl:hidden">
          {[
            // { src: "/bouncers.png", alt: "Bouncer", box: "h-[95%] w-[26%]", tilt: -5 },
            // { src: "/house1.png", alt: "House", box: "z-10 h-[70%] w-[42%]", tilt: 2 },
            { src: "/bouncers2.png", alt: "Car", box: "h-[90%] w-[90%]", tilt: -5 },
          ].map((s) => (
            <div key={s.src} className={`relative ${s.box}`} style={{ transform: `rotate(${s.tilt}deg)` }}>
              <Image
                src={s.src}
                alt={s.alt}
                fill
                quality={100}
                sizes="140px"
                className="select-none object-contain object-bottom"
                style={{ filter: edge("#FFFFFF") }}
              />
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes cta-marquee { to { transform: translateX(-50%); } }
        .cta-marquee { animation: cta-marquee 38s linear infinite; }
        @keyframes cta-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .cta-float { animation: cta-float 7s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .cta-marquee, .cta-float { animation: none; }
        }
      `}</style>
    </section>
  );
}
