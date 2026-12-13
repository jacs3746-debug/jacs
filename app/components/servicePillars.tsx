"use client";

import Image from "next/image";
import { ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { Button } from "./button";

/**
 * Section 3: the services.
 *
 * Cards in the style of the four-card reference: a big two-line service name
 * (first line strong, second line faded), a large cut-out that bleeds off the
 * card edge, and one button at the bottom. Our own colours: navy, blue, lime
 * and white. The fourth card (Drivers) is marked "Coming soon".
 *
 * The stacking still works the Codegrid way:
 *  - every card is position: sticky with the SAME top, so the next card
 *    slides over the one before it
 *  - each card except the last gets one scrubbed tween, from the moment it
 *    pins to the moment the LAST card pins:
 *        scale: 1 - SCALE_STEP * depth,  y: -LIFT * depth
 *    with the transform origin at the top, so the cards behind get narrower
 *    and peek out above the one in front
 *
 * Other animation (GSAP ScrollTrigger): title words rise, each cut-out slides
 * in from the right when its card arrives.
 *
 * Smooth scrolling comes from <SmoothScroll /> (Lenis).
 *
 *   npm i gsap
 */

type Theme = "navy" | "blue" | "lime" | "white";

type Pillar = {
  id: string;
  line1: string;
  line2: string;
  theme: Theme;
  img: string;
  alt: string;
  /** where the cut-out sits (it bleeds off the edge on purpose) */
  box: string;
  fit: string;
  cta?: string;
  href?: string;
  soon?: boolean;
};

const pillars: Pillar[] = [
  {
    id: "bouncers",
    line1: "Bouncers",
    line2: "& Security",
    theme: "navy",
    img: "/bouncer0.png",
    alt: "Bouncer with arms crossed",
    box: "right-[2%] top-[15%] h-[112%] w-[46%]",
    fit: "object-contain object-top",
    cta: "Register as a customer",
    href: "#join",
  },
  {
    id: "cars",
    line1: "Car",
    line2: "Rentals",
    theme: "blue",
    img: "/car5.png",
    alt: "Black sedan",
    box: "-right-[8%] bottom-[9%] h-[56%] w-[66%]",
    fit: "object-contain object-right-bottom",
    cta: "Register as a customer",
    href: "#join",
  },
  {
    id: "apartments",
    line1: "Apartment",
    line2: "Rentals",
    theme: "lime",
    img: "/house2.png",
    alt: "Modern house",
    box: "-right-[8%] bottom-[5%] h-[60%] w-[64%]",
    fit: "object-contain object-right-bottom",
    cta: "Register as a customer",
    href: "#join",
  },
  {
    id: "drivers",
    line1: "Driver",
    line2: "Hire",
    theme: "white",
    img: "/car2.png",
    alt: "Car",
    box: "-right-[10%] bottom-[10%] h-[52%] w-[62%]",
    fit: "object-contain object-right-bottom grayscale opacity-60",
    soon: true,
  },
];

const themes: Record<
  Theme,
  { card: string; title: string; faded: string; btn: "primary" | "dark" }
> = {
  navy: {
    card: "bg-[#0D121B] bg-[radial-gradient(circle_at_78%_35%,#1E2B42_0%,transparent_62%)]",
    title: "text-white",
    faded: "text-white/40",
    btn: "primary",
  },
  blue: {
    card: "bg-gradient-to-br from-[#0A6CF0] via-[#2F86FF] to-[#6DB9FF]",
    title: "text-white",
    faded: "text-white/55",
    btn: "primary",
  },
  lime: {
    card: "bg-gradient-to-br from-[#C8F54A] to-[#E4FA93]",
    title: "text-[#0D121B]",
    faded: "text-[#0D121B]/40",
    btn: "dark",
  },
  white: {
    card: "bg-white",
    title: "text-[#0D121B]",
    faded: "text-[#0D121B]/35",
    btn: "dark",
  },
};

// per level of depth: how much smaller a card gets, and how far it lifts (px).
// Four cards, so the steps are gentler than with three.
const SCALE_STEP = 0.06;
const LIFT = 18;

// heading that rises word by word
function Words({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          className="mr-[0.2em] inline-block overflow-hidden pb-[0.1em] pt-[0.06em] -mb-[0.1em] -mt-[0.06em] align-top"
        >
          <span data-word className="inline-block">
            {w}
          </span>
        </span>
      ))}
    </>
  );
}

export default function ServicePillars() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const header = el.querySelector("[data-header]");

      // title
      gsap.from(el.querySelectorAll("[data-word]"), {
        yPercent: 115,
        duration: 0.9,
        ease: "power4.out",
        stagger: 0.07,
        scrollTrigger: { trigger: header, start: "top 82%" },
      });
      gsap.from(el.querySelectorAll("[data-fade]"), {
        y: 20,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.3,
        scrollTrigger: { trigger: header, start: "top 82%" },
      });

      // the deck
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", el);
      const last = cards[cards.length - 1];
      const pin = () => getComputedStyle(cards[0]).top; // every card has the same sticky top

      cards.forEach((card, i) => {
        const depth = cards.length - 1 - i;

        if (depth) {
          gsap.to(card, {
            scale: 1 - SCALE_STEP * depth,
            y: -LIFT * depth,
            ease: "none",
            scrollTrigger: {
              trigger: card,
              start: () => `top ${pin()}`,
              endTrigger: last,
              end: () => `top ${pin()}`,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
        }

        // the cut-out is a child, so it never fights the card's own transform
        gsap.from(card.querySelector("[data-card-img]"), {
          x: 80,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: card, start: "top 85%" },
        });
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
      id="services"
      ref={root}
      className="relative z-10 bg-[#F1F6FD] pb-24 pt-20 shadow-[0_-30px_60px_-24px_rgba(6,40,110,0.45)] md:pb-40 md:pt-36"
    >
      {/* less side padding on phones, so the cards get the width */}
      <div className="mx-auto grid max-w-6xl gap-10 px-3 sm:px-5 lg:grid-cols-[minmax(0,34rem)_1fr] lg:gap-16 xl:gap-28">
        {/* title: right on desktop, stays in view while the deck scrolls */}
        <header
          data-header
          className="flex flex-col px-2 sm:px-0 lg:order-2 lg:sticky lg:top-32 lg:items-end lg:self-start lg:text-right"
        >
          <h2 className="text-balance text-[2.6rem] font-bold leading-[0.92] tracking-[-0.07em] text-[#0D121B] sm:text-5xl md:text-6xl xl:text-7xl">
            <Words text="How jacs has you covered." />
          </h2>
          <p
            data-fade
            className="mt-5 max-w-sm text-pretty text-[15px] text-[#0D121B]/65 md:mt-6 md:text-lg"
          >
            Security, cars and apartments, all booked through one verified team.
            Drivers are coming soon.
          </p>
        </header>

        {/* the deck: every card sticks at the same top */}
        <div className="[--deck-top:5rem] md:[--deck-top:6rem] lg:order-1">
          {pillars.map((p) => {
            const t = themes[p.theme];
            return (
              <article
                key={p.id}
                data-card
                aria-labelledby={`${p.id}-title`}
                style={{ top: "var(--deck-top)" }}
                className={`group sticky mb-4 flex h-[19.5rem] origin-top flex-col overflow-hidden rounded-[1.75rem] p-5 will-change-transform sm:mb-6 sm:h-[22rem] sm:rounded-[2rem] sm:p-7 md:h-[24rem] md:p-8 ${t.card}`}
              >
                {/* service name: first line strong, second line faded */}
                <h3
                  id={`${p.id}-title`}
                  className={`relative z-10 text-[2.15rem] font-bold leading-[0.95] tracking-[-0.05em] sm:text-[2.9rem] md:text-[3.4rem] ${t.title}`}
                >
                  <span className="block">{p.line1}</span>
                  <span className={`block ${t.faded}`}>{p.line2}</span>
                </h3>

                {/* the cut-out, bleeding off the edge */}
                <div className={`pointer-events-none absolute ${p.box}`}>
                  <div data-card-img className="h-full w-full">
                    <div className="relative h-full w-full origin-bottom-right transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]">
                      <Image
                        src={p.img}
                        alt={p.alt}
                        fill
                        quality={100}
                        sizes="(min-width: 768px) 360px, 70vw"
                        className={`select-none ${p.fit}`}
                      />
                    </div>
                  </div>
                </div>

                {/* the button, or "coming soon" */}
                <div className="relative z-10 mt-auto">
                  {p.soon ? (
                    <span className="inline-flex h-[42px] items-center gap-2 rounded-[10px] bg-[#0D121B]/[0.06] px-4 text-[15px] font-medium text-[#0D121B]/60">
                      <span className="size-1.5 rounded-full bg-[#0A6CF0]" aria-hidden="true" />
                      Coming soon
                    </span>
                  ) : (
                    <Button
                      href={p.href!}
                      size="md"
                      variant={t.btn}
                      rightIcon={<ArrowRight />}
                    >
                      {p.cta}
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}