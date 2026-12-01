"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

/**
 * "Our work" gallery (client part). Gets its photos from gallery.tsx.
 *
 * An editorial slider, kept calm on purpose:
 *  - same-size cards, no tilt, no borders, no shadows, nothing repeating
 *  - the first card lines up with the page content, the row runs off the
 *    right edge so people know there is more
 *  - previous / next buttons, a "03 / 12" counter and a thin progress bar
 *  - swipe on phones, drag with the mouse, arrow keys when focused
 *  - an optional caption on each photo (see gallery.tsx for how to add them)
 *
 *   npm i gsap
 */

export type GalleryImage = { src: string; alt: string; title?: string; tag?: string };

// first card lines up with the 72rem content column, and the row scrolls to the screen edge
const EDGE = "max(1.25rem, calc((100vw - 72rem) / 2 + 1.25rem))";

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
              className="absolute bottom-[0.1em] left-0 h-[0.09em] w-full rounded-full bg-[#C8F54A]"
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

const pad = (n: number) => String(n).padStart(2, "0");

export default function GallerySlider({ images }: { images: GalleryImage[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, left: 0 });
  const [s, setS] = useState({ prev: false, next: images.length > 1, progress: 0, thumb: 100, index: 1 });

  const update = () => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    const progress = max > 0 ? t.scrollLeft / max : 0;
    const thumb = t.scrollWidth > 0 ? Math.max(14, (t.clientWidth / t.scrollWidth) * 100) : 100;
    setS({
      prev: t.scrollLeft > 4,
      next: t.scrollLeft < max - 4,
      progress,
      thumb,
      index: Math.min(images.length, Math.round(progress * (images.length - 1)) + 1),
    });
  };

  useEffect(() => {
    update();
    const t = track.current;
    t?.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      t?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [images.length]);

  const slide = (dir: 1 | -1) => {
    const t = track.current;
    if (!t) return;
    const card = t.querySelector<HTMLElement>("[data-slide]");
    const step = card ? card.offsetWidth + 20 : t.clientWidth * 0.8;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollBy({ left: dir * step, behavior: reduced ? "auto" : "smooth" });
  };

  // mouse drag (touch uses normal swipe scrolling)
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const t = track.current;
    if (!t || e.pointerType !== "mouse") return;
    drag.current = { down: true, x: e.clientX, left: t.scrollLeft };
    t.style.scrollSnapType = "none";
    t.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLDivElement>) => {
    const t = track.current;
    if (!t || !drag.current.down) return;
    t.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };
  const up = () => {
    const t = track.current;
    if (!t || !drag.current.down) return;
    drag.current.down = false;
    t.style.scrollSnapType = "";
  };
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      slide(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      slide(-1);
    }
  };

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const head = { trigger: el.querySelector("[data-g-header]"), start: "top 85%" };
      gsap.from(el.querySelectorAll("[data-word]"), {
        yPercent: 115, duration: 0.9, ease: "power4.out", stagger: 0.07, scrollTrigger: head,
      });
      gsap.from(el.querySelector("[data-underline]"), {
        scaleX: 0, transformOrigin: "left center", duration: 0.7, ease: "power3.out", delay: 0.5, scrollTrigger: head,
      });
      gsap.from(el.querySelectorAll("[data-fade]"), {
        y: 20, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.1, delay: 0.35, scrollTrigger: head,
      });
      gsap.from(el.querySelectorAll("[data-slide]"), {
        x: 70, opacity: 0, duration: 0.9, ease: "power3.out", stagger: 0.08,
        scrollTrigger: { trigger: el.querySelector("[data-track]"), start: "top 90%" },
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
    <div ref={root} className="pt-20 md:pt-28">
      {/* heading + controls */}
      <div data-g-header className="mx-auto flex max-w-6xl flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-balance text-[2.6rem] font-bold leading-[0.92] tracking-[-0.07em] text-white sm:text-5xl md:text-6xl">
            <Words text="Our work, up close." underlineIndex={1} />
          </h2>
          <p data-fade className="mt-5 max-w-md text-pretty text-[15px] text-white/65 md:text-lg">
            Events secured, rides delivered and stays hosted. A look at what we
            have done.
          </p>
        </div>

        <div data-fade className="flex items-center gap-4">
          <p className="text-sm font-medium tabular-nums text-white/55" aria-live="polite">
            <span className="text-white">{pad(s.index)}</span> / {pad(images.length)}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => slide(-1)}
              disabled={!s.prev}
              aria-label="Previous photos"
              className="grid size-12 place-items-center rounded-full bg-white/10 text-white outline-none transition-colors hover:bg-[#C8F54A] hover:text-[#0D121B] focus-visible:bg-[#C8F54A] focus-visible:text-[#0D121B] disabled:pointer-events-none disabled:opacity-30"
            >
              <ArrowLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => slide(1)}
              disabled={!s.next}
              aria-label="Next photos"
              className="grid size-12 place-items-center rounded-full bg-white/10 text-white outline-none transition-colors hover:bg-[#C8F54A] hover:text-[#0D121B] focus-visible:bg-[#C8F54A] focus-visible:text-[#0D121B] disabled:pointer-events-none disabled:opacity-30"
            >
              <ArrowRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* the row */}
      <div
        ref={track}
        data-track
        role="region"
        aria-label="Our work gallery"
        tabIndex={0}
        onKeyDown={key}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1 outline-none [scrollbar-width:none] md:mt-12 md:cursor-grab md:gap-5 md:active:cursor-grabbing [&::-webkit-scrollbar]:hidden"
        style={{ paddingInline: EDGE, scrollPaddingInline: EDGE }}
      >
        {images.map((img, i) => (
          <figure
            key={img.src}
            data-slide
            className="group relative aspect-[4/5] w-[76vw] max-w-[22rem] shrink-0 snap-start overflow-hidden rounded-3xl bg-white/5 sm:w-[20rem] lg:w-[23rem] lg:max-w-none"
          >
            <Image
              src={img.src}
              alt={img.alt}
              fill
              draggable={false}
              sizes="(min-width: 1024px) 368px, (min-width: 640px) 320px, 76vw"
              className="select-none object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            />
            <span className="absolute left-4 top-4 rounded-full bg-black/30 px-2.5 py-1 text-xs font-medium tabular-nums text-white backdrop-blur-md">
              {pad(i + 1)}
            </span>

            {(img.title || img.tag) && (
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-5 pb-5 pt-16">
                {img.tag && (
                  <span className="inline-block rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                    {img.tag}
                  </span>
                )}
                {img.title && (
                  <p className="mt-2 text-lg font-semibold leading-tight tracking-[-0.02em] text-white">
                    {img.title}
                  </p>
                )}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {/* progress */}
      <div className="mx-auto mt-6 max-w-6xl px-5">
        <div className="relative h-[3px] rounded-full bg-white/10" aria-hidden="true">
          <div
            className="absolute inset-y-0 rounded-full bg-[#C8F54A] transition-[left,width] duration-200 ease-out"
            style={{ width: `${s.thumb}%`, left: `${s.progress * (100 - s.thumb)}%` }}
          />
        </div>
      </div>
    </div>
  );
}