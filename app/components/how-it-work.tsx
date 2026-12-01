"use client";

import Image from "next/image";
import { ArrowRight, Check } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";
import { Button } from "./button";

/**
 * Section 5: How it works (clean version).
 *
 * Three plain white cards. Each one is:
 *   picture area on top  ->  large two-tone text  ->  step pill on the bottom edge
 * No arrows between cards. The step pills (01 / 02 / 03) carry the order.
 * No looping animations, almost no shadow, almost no small text.
 *
 * Uses /bb.jpg, /house5.PNG and /car4.PNG. Swap in better photos for
 * steps 2 and 3 whenever you have them (just change the src values).
 *
 *   npm i gsap lucide-react
 */

/* ---------- card ---------- */

function StepCard({
  n,
  label,
  title,
  sub,
  bg,
  pill,
  children,
}: {
  n: string;
  label: string;
  title: string;
  sub: string;
  bg: string;
  pill: string;
  children: ReactNode;
}) {
  return (
    <div>
      {/* the card itself is the picture */}
      <div className="relative">
        <div
          aria-hidden="true"
          className={`relative grid aspect-square place-items-center overflow-hidden rounded-[32px] ${bg}`}
        >
          <div className="scale-[0.8] sm:scale-100">{children}</div>
        </div>

        {/* step label on the bottom edge, one colour per card */}
        <span
          className={`absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border-[3px] px-4 py-1.5 text-sm font-semibold ${pill}`}
        >
          <span className="font-medium opacity-60">{n}</span>
          {label}
        </span>
      </div>

      {/* large text under the card */}
      <h3 className="mt-10 text-center text-[28px] font-semibold leading-[1.05] tracking-[-0.045em] text-white sm:text-[32px]">
        {title}
        <span className="block text-white/55">{sub}</span>
      </h3>
    </div>
  );
}

/* ---------- 01: browse (three stacked photos) ---------- */

const photo =
  "relative h-full w-full overflow-hidden rounded-[18px] border-[3px] border-white bg-sky-100 shadow-[0_10px_20px_-12px_rgba(6,40,110,0.45)]";

function BrowseArt() {
  return (
    <div className="relative h-48 w-[19rem]">
      <div className="absolute bottom-0 left-0 h-44 w-[8.5rem] -rotate-[8deg]">
        <div className={photo}>
          <Image src="/bb.jpg" alt="" fill sizes="120px" className="object-cover" />
        </div>
      </div>
      <div className="absolute bottom-0 right-0 h-44 w-[8.5rem] rotate-[8deg]">
        <div className={photo}>
          <Image src="/car4.PNG" alt="" fill sizes="120px" className="object-cover" />
        </div>
      </div>
      <div className="absolute bottom-0 left-1/2 z-10 h-44 w-[8.5rem] -translate-x-1/2">
        <div className={photo}>
          <Image src="/house5.PNG" alt="" fill sizes="120px" className="object-cover" />
        </div>
      </div>
    </div>
  );
}

/* ---------- 02: book (a booked card and a receipt, overlapped) ---------- */

function BookArt() {
  return (
    <div className="relative h-48 w-[15.5rem]">
      {/* booked */}
      <div className="absolute bottom-0 left-0 z-10 h-44 w-[8.5rem] -rotate-[5deg] overflow-hidden rounded-[18px] border-[3px] border-white bg-sky-100">
        <Image src="/car4.PNG" alt="" fill sizes="140px" className="object-cover" />
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-[#C8F54A] px-2.5 py-1 text-xs font-semibold leading-none text-[#0D121B]">
          <Check className="size-3" strokeWidth={3} />
          Booked
        </span>
      </div>

      {/* receipt */}
      <div className="absolute bottom-0 right-0 h-44 w-[8.5rem] rotate-[5deg] rounded-[18px] border-[3px] border-white bg-white p-3 text-[#0D121B]">
        <span className="text-xs font-semibold text-[#0D121B]/45">Receipt</span>
        <div className="mt-3 space-y-2">
          <div className="h-1.5 w-full rounded-full bg-[#EBEEF3]" />
          <div className="h-1.5 w-4/5 rounded-full bg-[#EBEEF3]" />
          <div className="h-1.5 w-3/5 rounded-full bg-[#EBEEF3]" />
        </div>
        <div className="absolute inset-x-3 bottom-3 border-t border-dashed border-[#0D121B]/20 pt-2 text-base font-semibold">
          ₦45,000
        </div>
      </div>
    </div>
  );
}

/* ---------- 03: track (same layout as card 2) ---------- */

function TrackArt() {
  return (
    <div className="relative h-48 w-[15.5rem]">
      {/* upcoming booking, behind */}
      <div className="absolute bottom-0 left-0 h-44 w-[8.5rem] -rotate-[5deg] overflow-hidden rounded-[18px] border-[3px] border-white bg-sky-100">
        <Image src="/bb.jpg" alt="" fill sizes="140px" className="object-cover" />
        <span className="absolute left-2 top-2 rounded-full bg-white px-2.5 py-1 text-xs font-semibold leading-none text-[#0D121B]">
          Sat
        </span>
        <span className="absolute inset-x-3 bottom-3 h-1.5 overflow-hidden rounded-full bg-white/70">
          <span className="block h-full w-1/5 rounded-full bg-[#0A6CF0]" />
        </span>
      </div>

      {/* live booking, in front */}
      <div className="absolute bottom-0 right-0 z-10 h-44 w-[8.5rem] rotate-[5deg] overflow-hidden rounded-[18px] border-[3px] border-white bg-sky-100">
        <Image src="/car4.PNG" alt="" fill sizes="140px" className="object-cover" />
        <span className="absolute left-2 top-2 flex items-center gap-1.5 rounded-full bg-[#C8F54A] px-2.5 py-1 text-xs font-semibold leading-none text-[#0D121B]">
          <span className="size-1.5 rounded-full bg-[#0D121B]" />
          Live
        </span>
        <span className="absolute inset-x-3 bottom-3 h-1.5 overflow-hidden rounded-full bg-white/70">
          <span className="block h-full w-2/3 rounded-full bg-[#0A6CF0]" />
        </span>
      </div>
    </div>
  );
}

/* ---------- steps ---------- */

const steps = [
  {
    n: "01",
    label: "Browse",
    title: "Browse everything",
    sub: "bouncers, cars and apartments.",
    bg: "bg-gradient-to-br from-sky-100 to-white",
    pill: "border-[#F7FCFF] bg-[#0A6CF0] text-white",
    Art: BrowseArt,
  },
  {
    n: "02",
    label: "Book",
    title: "Pick, book and pay",
    sub: "then get your receipt.",
    bg: "bg-gradient-to-br from-[#E3FB9A] to-[#C8F54A]",
    pill: "border-[#CFF75E] bg-[#0D121B] text-[#C8F54A]",
    Art: BookArt,
  },
  {
    n: "03",
    label: "Track",
    title: "Track it all",
    sub: "in your active bookings.",
    bg: "bg-gradient-to-br from-[#1B2840] to-[#0D121B]",
    pill: "border-[#111724] bg-[#C8F54A] text-[#0D121B]",
    Art: TrackArt,
  },
];

function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          className="relative mr-[0.2em] inline-block overflow-hidden pb-[0.12em] pt-[0.06em] -mb-[0.12em] -mt-[0.06em] align-top"
        >
          <span data-word className="inline-block">
            {w}
          </span>
        </span>
      ))}
    </>
  );
}

export default function HowItWorks() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(el.querySelectorAll("[data-word]"), {
        yPercent: 115,
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.07,
        scrollTrigger: { trigger: el.querySelector("[data-hiw-header]"), start: "top 85%" },
      });
      gsap.from(el.querySelectorAll("[data-step]"), {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: { trigger: el.querySelector("[data-hiw-grid]"), start: "top 85%" },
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
      id="how-it-works"
      ref={root}
      className="relative isolate overflow-hidden bg-gradient-to-b from-[#0A6CF0] via-[#1E8BFF] to-[#8CCBFF] px-3 py-16 text-white sm:px-5 sm:py-20 md:py-28"
    >
      <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-white/20 blur-3xl" />

      <div className="mx-auto max-w-6xl">
        <header
          data-hiw-header
          className="mx-auto flex max-w-3xl flex-col items-center text-center"
        >
          <h2 className="text-balance text-4xl font-bold leading-[0.98] tracking-[-0.06em] sm:text-5xl md:text-6xl">
            <span className="block">
              <Words text="Up and running" />
            </span>
            <span className="block text-white/55">
              <Words text="in three steps." />
            </span>
          </h2>
        </header>

        <ol
          data-hiw-grid
          className="mx-auto mt-14 grid max-w-md gap-14 md:mt-16 lg:max-w-none lg:grid-cols-3 lg:gap-8"
        >
          {steps.map(({ n, label, title, sub, bg, pill, Art }) => (
            <li key={n} data-step>
              <StepCard n={n} label={label} title={title} sub={sub} bg={bg} pill={pill}>
                <Art />
              </StepCard>
            </li>
          ))}
        </ol>

        <div className="mt-16 flex w-full flex-col items-center justify-center gap-3 sm:flex-row md:mt-20">
          <Button
            href="#get-started"
            size="md"
            variant="primary"
            className="w-full sm:w-auto"
            rightIcon={<ArrowRight />}
          >
            Get started
          </Button>
          <Button href="#browse" size="md" variant="glass" className="w-full sm:w-auto">
            Browse listings
          </Button>
        </div>
      </div>
    </section>
  );
}