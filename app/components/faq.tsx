"use client";

import Image from "next/image";
import { ArrowRight, Plus } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";
import { Button } from "./button";

/**
 * Section 8: FAQ (rebuilt).
 *
 * Built to answer the doubts that stop people booking, then hand them to a
 * human or the next step. No auto-playing stage, no mock cards.
 *
 *   left (sticky on desktop)        right
 *   - heading                       - 7 questions, one open at a time
 *   - "Ask our team" card             open = navy card, lime plus, answer,
 *     (WhatsApp + email)              and a link to the next step
 *
 * What makes it convert:
 *   - the order follows the buyer's worries: price, bundles, speed, vetting,
 *     insurance, payment, joining
 *   - each answer ends with a link to the right section (browse, safety...)
 *   - a direct line to your team sits next to the questions (and under them
 *     on phones)
 *   - FAQ structured data (JSON-LD) so Google can show these answers
 *
 * !! PLACEHOLDERS to replace: WHATSAPP and EMAIL below, and the #contact link.
 * !! ANSWERS come from your earlier copy. The last one changed: driver and
 *    partner sign-up is "coming soon" now, so it says that. Check every
 *    answer is true before you publish.
 *
 *   npm i gsap lucide-react
 */

const WHATSAPP = "https://wa.me/234XXXXXXXXXX"; // PLACEHOLDER: your WhatsApp number
const EMAIL = "mailto:hello@jacs.ng"; // PLACEHOLDER: your support email

type Item = {
  q: string;
  a: string;
  cta?: { label: string; href: string };
};

const items: Item[] = [
  {
    q: "Can I see prices and photos before registering?",
    a: "Yes. Browse all verified apartments, cars and security packages with real photos and upfront pricing before you create an account.",
    cta: { label: "Start browsing", href: "#browse" },
  },
  {
    q: "Can I bundle security, a car and an apartment?",
    a: "Yes. Book any service on its own, or combine a stay, a chauffeur-driven vehicle and close-protection personnel in one checkout.",
    cta: { label: "Browse services", href: "#browse" },
  },
  {
    q: "How fast can I get a bouncer or vehicle?",
    a: "Standard bookings need 24 hours' notice. Express dispatch is available within 2 to 4 hours for urgent airport pickups, movements and events.",
  },
  {
    q: "How are bouncers and drivers vetted?",
    a: "All personnel come through licensed partner agencies. They pass identity verification, background screening and professional conduct checks.",
    cta: { label: "See how we keep you safe", href: "#safety" },
  },
  {
    q: "Are the cars and stays insured?",
    a: "Yes. Every listed vehicle carries partner rental insurance, and verified apartments include host protection coverage.",
    cta: { label: "See our safeguards", href: "#safety" },
  },
  {
    q: "Is my payment safe?",
    a: "Yes. Payments go through encrypted gateways. Funds are held securely until your check-in, vehicle handover or security deployment is confirmed.",
    cta: { label: "How it works", href: "#how-it-works" },
  },
  {
    q: "Can I join as a driver or partner?",
    a: "Driver and partner sign-up is coming soon. Vehicle owners, property hosts and security agencies can message us now, and we will tell you the moment it opens.",
    cta: { label: "Talk to us", href: "#contact" },
  },
];

/* FAQ structured data, built from the same list */
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: items.map((i) => ({
    "@type": "Question",
    name: i.q,
    acceptedAnswer: { "@type": "Answer", text: i.a },
  })),
};

function Words({ text, underlineIndex }: { text: string; underlineIndex: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span
          key={i}
          className="relative mr-[0.2em] inline-block overflow-hidden pb-[0.12em] pt-[0.06em] -mb-[0.12em] -mt-[0.06em] align-top"
        >
          {i === underlineIndex && (
            <span
              data-underline
              aria-hidden="true"
              className="absolute inset-x-[-0.04em] bottom-[0.16em] top-[0.5em] rounded-[0.12em] bg-[#C8F54A]"
            />
          )}
          <span data-word className="relative z-10 inline-block">
            {w}
          </span>
        </span>
      ))}
    </>
  );
}

/* die-cut sticker edge, same technique as the hero */
const STAMPS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return { cos: Math.cos(a), sin: Math.sin(a) };
});

function StickerFilter() {
  const edge = 3;
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <filter id="faq-edge" x="-10%" y="-10%" width="120%" height="125%" colorInterpolationFilters="sRGB">
          {STAMPS.map((s, i) => (
            <feOffset key={i} in="SourceAlpha" dx={s.cos * edge} dy={s.sin * edge} result={`o${i}`} />
          ))}
          <feMerge result="spread">
            {STAMPS.map((_, i) => (
              <feMergeNode key={i} in={`o${i}`} />
            ))}
          </feMerge>
          <feFlood floodColor="#FFFFFF" />
          <feComposite in2="spread" operator="in" result="edge" />
          <feMerge result="sticker">
            <feMergeNode in="edge" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
          <feDropShadow in="sticker" dx="0" dy="8" stdDeviation="6" floodColor="#000" floodOpacity="0.35" />
        </filter>
      </defs>
    </svg>
  );
}

/* the direct line to your team: the bouncer sticker stands in the corner */
function AskCard({ className = "" }: { className?: string }) {
  return (
    <div
      data-fade
      className={`relative overflow-hidden rounded-[28px] bg-[#0D121B] p-6 text-white sm:p-8 ${className}`}
    >
      <span aria-hidden="true" className="absolute -right-10 -top-10 size-44 rounded-full bg-white/[0.06]" />
      <div
        aria-hidden="true"
        className="absolute right-5 top-5 h-32 w-24 sm:h-36 sm:w-28"
        style={{ transform: "rotate(4deg)", transformOrigin: "50% 100%" }}
      >
        <Image
          src="/bouncer.png"
          alt=""
          fill
          quality={100}
          sizes="140px"
          className="select-none object-contain object-bottom"
          style={{ filter: "url(#faq-edge)" }}
        />
      </div>

      <span className="relative inline-flex rounded-full bg-[#C8F54A] px-3.5 py-2 text-sm font-semibold leading-none text-[#0D121B]">
        Abuja support team
      </span>
      <p className="relative mt-4 pr-24 text-[28px] font-semibold leading-[1.05] tracking-[-0.045em] sm:pr-28 sm:text-[32px]">
        Still have a question?
        <span className="block font-semibold leading-[1.05] tracking-[-0.045em] text-white/45">Ask our team.</span>
      </p>
      <div className="relative mt-7 flex flex-col gap-3">
        <Button
          href={WHATSAPP}
          size="lg"
          variant="primary"
          className="w-full"
          rightIcon={<ArrowRight />}
        >
          Chat on WhatsApp
        </Button>
        <Button href={EMAIL} size="lg" variant="glass" className="w-full">
          Email us
        </Button>
      </div>
    </div>
  );
}

export default function Faq() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const head = { trigger: el.querySelector("[data-faq-header]"), start: "top 85%" };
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
        delay: 0.55,
        scrollTrigger: head,
      });
      gsap.from(el.querySelectorAll("[data-fade]"), {
        y: 24,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        stagger: 0.1,
        delay: 0.3,
        scrollTrigger: head,
      });
      gsap.from(el.querySelectorAll("[data-row]"), {
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.07,
        scrollTrigger: { trigger: el.querySelector("[data-list]"), start: "top 88%" },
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
      id="faq"
      ref={root}
      className="relative bg-white px-3 py-16 text-[#0D121B] antialiased sm:px-5 sm:py-20 md:py-28"
    >
      <StickerFilter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:gap-16">
        {/* left: heading + ask card (sticky on desktop) */}
        <div className="lg:sticky lg:top-28">
          <header data-faq-header>
            <h2 className="text-balance text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-5xl md:text-[56px]">
              <Words text="Quick answers before you book." underlineIndex={1} />
            </h2>
            <p data-fade className="mt-5 max-w-sm text-pretty text-[17px] leading-[1.6] text-[#0D121B]/65 md:text-lg">
              What people ask us first, answered straight.
            </p>
          </header>
          <AskCard className="mt-8 hidden lg:block" />
        </div>

        {/* right: the questions */}
        <div>
          <ul data-list className="grid gap-3">
            {items.map((f, i) => {
              const on = open === i;
              return (
                <li
                  key={f.q}
                  data-row
                  className={`overflow-hidden rounded-[24px] transition-colors duration-300 ${
                    on ? "bg-[#0D121B] text-white" : "bg-[#F1F4F9] text-[#0D121B] hover:bg-[#E8EDF5]"
                  }`}
                >
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${i}`}
                      aria-expanded={on}
                      aria-controls={`faq-a-${i}`}
                      onClick={() => setOpen(on ? null : i)}
                      className="flex w-full cursor-pointer items-center justify-between gap-5 px-5 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0A6CF0] sm:px-7 sm:py-6"
                    >
                      <span className="text-[18px] font-semibold leading-snug tracking-[-0.02em] sm:text-[21px]">
                        {f.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid size-9 shrink-0 place-items-center rounded-full transition-[transform,background-color] duration-300 ${
                          on ? "rotate-45 bg-[#C8F54A] text-[#0D121B]" : "bg-white text-[#0D121B]"
                        }`}
                      >
                        <Plus className="size-5" strokeWidth={2.4} />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`faq-a-${i}`}
                    role="region"
                    aria-labelledby={`faq-q-${i}`}
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl tracking-[-0.05em] px-5 text-[15px] leading-[1.6] text-white/75 sm:px-7 sm:text-[17px]">
                        {f.a}
                      </p>
                      {f.cta ? (
                        <a
                          href={f.cta.href}
                          tabIndex={on ? 0 : -1}
                          className="mx-5 mb-6 mt-4 inline-flex items-center gap-2 rounded-full text-[16px] font-semibold text-[#C8F54A] outline-none transition-opacity hover:opacity-80 focus-visible:underline sm:mx-7"
                        >
                          {f.cta.label}
                          <ArrowRight className="size-4" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="block h-6" />
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* phones and tablets: the ask card sits under the questions */}
          <AskCard className="mt-6 lg:hidden" />
        </div>
      </div>
    </section>
  );
}