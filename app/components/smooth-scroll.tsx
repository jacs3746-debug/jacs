"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect } from "react";

/**
 * Smooth scrolling for the whole page (Lenis), wired to GSAP ScrollTrigger the
 * same way as in your screenshot:
 *
 *   const lenis = new Lenis();
 *   lenis.on("scroll", ScrollTrigger.update);
 *   gsap.ticker.add((time) => lenis.raf(time * 1000));
 *   gsap.ticker.lagSmoothing(0);
 *
 * Render <SmoothScroll /> ONCE, at the top of your page (see page.example.tsx).
 * It draws nothing. Skipped for people who prefer reduced motion.
 *
 * Anchor links (#services, #browse, ...) glide too, and stop 64px short so
 * the fixed navbar does not cover the section title.
 *
 *   npm i lenis gsap
 */
export default function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({ anchors: { offset: -64 } });
    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
