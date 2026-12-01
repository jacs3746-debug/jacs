"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CarFront, LayoutGrid, Search, ShieldHalf, Warehouse, X } from "lucide-react";
import { Button } from "@/app/components/button"; // <- same path as the auth pages
import DiscoverBar from "./discover-bar";

/* Desktop: as you scroll, the title and tagline fade away and the search pill closes down to its
   round button, which glides to the top right. A real position:fixed Button then takes over and
   stays there. No bar, no title. */
const HERO_H = 300;
const END = 220; // scroll distance (px) over which the pill collapses
const TITLE_TOP = 24;
const PILL_TOP = 160;
const BTN = 48; // Button size="lg" is 48px
const PILL_PAD = 8; // gap between the pill's edge and its button
const FIXED_TOP = 16; // where the fixed button sits (px from viewport top)
const FIXED_RIGHT = 36; // px from viewport right (12px frame + 24px)

const services = [
  { label: "All", href: "/app", icon: LayoutGrid },
  { label: "Bouncers", href: "/app/bouncers", icon: ShieldHalf },
  { label: "Cars", href: "/app/cars", icon: CarFront },
  { label: "Apartments", href: "/app/apartments", icon: Warehouse },
];

const pillBase =
  "inline-flex h-10 shrink-0 select-none items-center gap-2 whitespace-nowrap rounded-full px-4 text-[15px] font-medium antialiased outline-none transition-[background-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6CF0] active:scale-[0.97]";
const pillOff =
  "bg-white text-[#0D121B]/75 bg-[image:linear-gradient(rgba(13,18,27,0.03),rgba(13,18,27,0)_45%,rgba(255,255,255,0.6))] shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_0_0_1px_rgba(13,18,27,0.1)] hover:text-[#0D121B]";
const pillOn =
  "bg-[#0A6CF0] text-white bg-[image:linear-gradient(rgba(255,255,255,0.22),rgba(255,255,255,0)_60%,rgba(0,0,0,0.06))] shadow-[0_1px_3px_rgba(6,40,110,0.35),inset_0_1px_0_rgba(255,255,255,0.4),inset_0_0_0_1px_rgba(6,40,110,0.28)]";
const popShadow = "shadow-[0_18px_40px_-12px_rgba(13,18,27,0.3)]";

export default function HomeHeader() {
  const pathname = usePathname();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const [collapsed, setCollapsed] = useState(false);
  const [openD, setOpenD] = useState(false); // desktop popover
  const [openM, setOpenM] = useState(false); // phone popover

  /* scroll choreography: desktop only, and only when motion is welcome */
  useEffect(() => {
    const title = titleRef.current;
    const sub = subRef.current;
    const pill = pillRef.current;
    if (!title || !sub || !pill) return;

    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "none", duration: 1 },
        scrollTrigger: {
          start: 0,
          end: END,
          scrub: 0.4,
          invalidateOnRefresh: true,
          onUpdate: (self) => setCollapsed(self.progress > 0.94),
        },
      });

      // where the pill's button sits on the page right now, ignoring any transform already applied
      const base = () => {
        const r = pill.getBoundingClientRect();
        return {
          right: r.right - Number(gsap.getProperty(pill, "x")),
          centerY: r.top + window.scrollY - Number(gsap.getProperty(pill, "y")) + r.height / 2,
        };
      };

      // title and tagline simply fade away
      tl.to(title, { autoAlpha: 0, y: -24, duration: 0.4 }, 0);
      tl.to(sub, { autoAlpha: 0, y: -16, duration: 0.3 }, 0);

      // pill: clip down to just its round button, and carry it to the fixed button's spot
      tl.fromTo(
        pill,
        { clipPath: () => `inset(0px 0px 0px 0px round ${pill.offsetHeight / 2}px)` },
        {
          clipPath: () => {
            const h = pill.offsetHeight;
            const w = pill.offsetWidth;
            const v = (h - BTN) / 2;
            return `inset(${v}px ${PILL_PAD}px ${v}px ${w - PILL_PAD - BTN}px round ${BTN / 2}px)`;
          },
          x: () => document.documentElement.clientWidth - FIXED_RIGHT - (base().right - PILL_PAD),
          y: () => FIXED_TOP + BTN / 2 - base().centerY + END,
        },
        0,
      );
      // the real fixed Button takes over at the very end (same look, so the swap is invisible)
      tl.to(pill, { autoAlpha: 0, duration: 0.06 }, 0.94);

      document.fonts?.ready.then(() => ScrollTrigger.refresh());

      return () => setCollapsed(false);
    });

    // reduced motion: no animation, but still show the fixed search button once you have scrolled
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: reduce)", () => {
      const st = ScrollTrigger.create({ start: END, end: "max", onToggle: (self) => setCollapsed(self.isActive) });
      return () => {
        st.kill();
        setCollapsed(false);
      };
    });

    return () => mm.revert();
  }, []);

  /* keep the clipped form out of the tab order */
  useEffect(() => {
    pillRef.current?.toggleAttribute("inert", collapsed);
    if (!collapsed) setOpenD(false);
  }, [collapsed]);

  useEffect(() => {
    if (!openD && !openM) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenD(false);
        setOpenM(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openD, openM]);

  return (
    <>
      {/* target for the sidebar "Search" link */}
      <span id="search" aria-hidden="true" className="block h-0" />

      {openD || openM ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-20 bg-[#0D121B]/15"
          onClick={() => {
            setOpenD(false);
            setOpenM(false);
          }}
        />
      ) : null}

      {/* ---------- phones ---------- */}
      <header className="pb-4 pt-1 lg:hidden">
        <h1 className="text-[34px] font-bold leading-none tracking-[-0.05em]">
          Welcome to JACS<span className="text-[#0A6CF0]">.</span>
        </h1>
        <p className="mt-2 text-[15px] text-[#0D121B]/60">Verified security, rides and stays, all in one place.</p>
      </header>

      <div className="sticky top-0 z-30 -mx-3 bg-[#F1F6FD] px-3 py-2 sm:-mx-8 sm:px-8 lg:hidden">
        <div className="flex items-center gap-2">
          <nav
            aria-label="Services"
            className="flex min-w-0 flex-1 gap-2 overflow-x-auto py-1 pr-5 [-webkit-overflow-scrolling:touch] [mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {services.map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`${pillBase} ${pathname === href ? pillOn : pillOff}`}>
                <Icon className="size-[18px]" strokeWidth={1.9} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
          <Button
            size="md"
            onClick={() => setOpenM((o) => !o)}
            aria-expanded={openM}
            aria-label={openM ? "Close search" : "Open search"}
            leftIcon={openM ? <X aria-hidden="true" /> : <Search aria-hidden="true" />}
            className="!w-[42px] !h-[42px] !gap-0 !rounded-full !px-0"
          >
            <span className="sr-only">{openM ? "Close search" : "Open search"}</span>
          </Button>
        </div>
        {openM ? (
          <div className={`absolute inset-x-3 top-full z-40 mt-1 rounded-[28px] sm:inset-x-8 ${popShadow}`}>
            <DiscoverBar onDone={() => setOpenM(false)} />
          </div>
        ) : null}
      </div>

      {/* ---------- desktop ---------- */}
      <div style={{ height: HERO_H }} className="relative hidden lg:block">
        <div className="absolute inset-x-0 flex justify-center" style={{ top: TITLE_TOP }}>
          <h1 ref={titleRef} className="whitespace-nowrap text-6xl font-bold leading-none tracking-[-0.05em] will-change-transform">
            Welcome to JACS<span className="text-[#0A6CF0]">.</span>
          </h1>
        </div>
        <p ref={subRef} className="absolute inset-x-0 top-[96px] text-center text-lg text-[#0D121B]/60">
          Verified security, rides and stays, all in one place.
        </p>
        <div className="absolute inset-x-0 flex justify-center" style={{ top: PILL_TOP }}>
          <div ref={pillRef} className="w-full max-w-3xl will-change-transform">
            <DiscoverBar />
          </div>
        </div>
      </div>

      {/* the fixed search button, top right of the screen. Appears when the pill has collapsed. */}
      <div
        className="fixed z-30 hidden lg:block"
        style={{ top: FIXED_TOP, right: FIXED_RIGHT, opacity: collapsed ? 1 : 0, pointerEvents: collapsed ? "auto" : "none", transition: "opacity 150ms" }}
      >
        <Button
          size="lg"
          onClick={() => setOpenD((o) => !o)}
          aria-expanded={openD}
          aria-label={openD ? "Close search" : "Open search"}
          tabIndex={collapsed ? 0 : -1}
          leftIcon={openD ? <X aria-hidden="true" /> : <Search aria-hidden="true" />}
          className="!w-12 !gap-0 !rounded-full !px-0"
        >
          <span className="sr-only">{openD ? "Close search" : "Open search"}</span>
        </Button>
      </div>

      {openD && collapsed ? (
        <div
          className={`fixed z-40 hidden w-[min(48rem,calc(100vw-17rem))] rounded-[28px] lg:block ${popShadow}`}
          style={{ top: FIXED_TOP + BTN + 10, right: FIXED_RIGHT }}
        >
          <DiscoverBar onDone={() => setOpenD(false)} />
        </div>
      ) : null}
    </>
  );
}