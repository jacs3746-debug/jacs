"use client";

import { Check, Lock, LockOpen, type LucideIcon } from "lucide-react";
import gsap from "gsap";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * SegmentCard: a small interactive "status" card, modelled on the travel-time
 * card you sent (segmented switch, big rolling number, a route line with a
 * hollow start and filled end, one line of detail underneath).
 *
 * Used twice so the two sections match:
 *  - How it works, step 3 (Book & manage): Car | Bouncer | Stay tracking
 *  - Trust & safety (Secure payments): Pay | Escrow | Release
 *
 * What it does:
 *  - the white pill slides between the options
 *  - the big number rolls to its new value with a quick blur
 *  - the blue part of the route line slides and resizes
 *  - the small texts fade in from below
 *  - it demos itself (cycles) while on screen, and stops as soon as you click
 *
 * All numbers and texts are SAMPLE content, set in the `modes` you pass in.
 */

export type SegMode = {
  key: string;
  label: string;
  icon: LucideIcon;
  /** the big number */
  value: number;
  /** when this option is picked, roll up from this value instead of the old one */
  rollFrom?: number;
  unit?: string;
  sideLabel: string;
  sideValue: string;
  /** blue part of the route line, 0 to 1 */
  from: number;
  to: number;
  /** optional middle stop (the escrow lock) */
  mid?: { open: boolean; state: "idle" | "active" | "done" };
  end?: "ink" | "emerald";
  footLeft: string;
  footRight: string;
};

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function RollingNumber({
  value,
  from,
  tick,
  format,
}: {
  value: number;
  from?: number;
  tick: number;
  format: (n: number) => string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const first = useRef(true);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (first.current) {
      first.current = false;
      el.textContent = format(value);
      shown.current = value;
      return;
    }
    const start = from ?? shown.current;
    if (reduced() || start === value) {
      el.textContent = format(value);
      shown.current = value;
      return;
    }
    const obj = { v: start };
    const tl = gsap.timeline();
    tl.fromTo(el, { filter: "blur(5px)" }, { filter: "blur(0px)", duration: 0.6, ease: "power2.out" }, 0).to(
      obj,
      {
        v: value,
        duration: 0.85,
        ease: "power3.out",
        onUpdate: () => {
          shown.current = obj.v;
          el.textContent = format(Math.round(obj.v));
        },
      },
      0,
    );
    return () => {
      tl.kill();
      el.style.filter = "";
      el.textContent = format(value);
      shown.current = value;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, from, tick]);

  return <span ref={ref}>{format(value)}</span>;
}

export default function SegmentCard({
  title,
  subtitle,
  live,
  modes,
  tone = "white",
  size = "lg",
  format = (n: number) => String(n),
  ariaLabel,
}: {
  title: string;
  subtitle: string;
  live: string;
  modes: SegMode[];
  /** "white" card on a grey surface, "soft" grey card on a white surface */
  tone?: "white" | "soft";
  size?: "md" | "lg";
  format?: (n: number) => string;
  ariaLabel: string;
}) {
  const [i, setI] = useState(0);
  const m = modes[i];
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const touched = useRef(false);

  const surface = tone === "white" ? "bg-white  " : "bg-[#F4F7FB]";
  const nodeRing = tone === "white" ? "ring-white" : "ring-[#F4F7FB]";

  // demo itself while on screen, stop at the first click
  useEffect(() => {
    if (reduced()) return;
    const el = root.current;
    if (!el) return;
    const stop = () => window.clearInterval(timer.current);
    const io = new IntersectionObserver(
      ([e]) => {
        stop();
        if (e.isIntersecting && !touched.current) {
          timer.current = window.setInterval(() => setI((v) => (v + 1) % modes.length), 3400);
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop();
    };
  }, [modes.length]);

  const pick = (n: number) => {
    touched.current = true;
    window.clearInterval(timer.current);
    setI(n);
  };

  const midTone = {
    idle: "bg-white text-[#0D121B]/40",
    active: "bg-[#C8F54A] text-[#0D121B]",
    done: "bg-[#C8F54A] text-[#0D121B]",
  };

  return (
    <div ref={root} className={`rounded-[1.5rem] p-4 sm:p-5 ${surface}`}>
      {/* header */}
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[15px] font-semibold leading-tight text-[#0D121B]">{title}</p>
          <p className="mt-0.5 text-[13px] text-[#0D121B]/50">{subtitle}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-[13px] text-[#0D121B]/55">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-70 motion-reduce:animate-none" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
          </span>
          {live}
        </span>
      </div>

      {/* switch */}
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="relative mt-4 grid rounded-xl bg-[#0D121B]/[0.05] p-1"
        style={{ gridTemplateColumns: `repeat(${modes.length}, minmax(0, 1fr))` }}
      >
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 rounded-lg bg-white shadow-[0_1px_2px_rgba(13,18,27,0.14),0_0_0_0.5px_rgba(13,18,27,0.06)] transition-transform duration-500 ease-[cubic-bezier(0.34,1.2,0.64,1)] motion-reduce:transition-none"
          style={{
            width: `calc((100% - 0.5rem) / ${modes.length})`,
            transform: `translateX(${i * 100}%)`,
          }}
        />
        {modes.map((md, n) => {
          const Icon = md.icon;
          const on = n === i;
          return (
            <button
              key={md.key}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => pick(n)}
              className={`relative z-10 flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-1 py-2 text-[13px] font-medium outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-[#0A6CF0] ${
                on ? "text-[#0D121B]" : "text-[#0D121B]/50 hover:text-[#0D121B]/75"
              }`}
            >
              <Icon className="size-4 max-[339px]:hidden" strokeWidth={2} aria-hidden="true" />
              {md.label}
            </button>
          );
        })}
      </div>

      {/* number + side detail */}
      <div className="mt-5 flex items-end justify-between gap-3">
        <p
          className={`flex items-baseline font-medium leading-none tracking-[-0.05em] text-[#0D121B] ${
            size === "lg" ? "text-[2.8rem] sm:text-[3.4rem]" : "text-[2.1rem] sm:text-[2.6rem]"
          }`}
          aria-live="polite"
        >
          <RollingNumber value={m.value} from={m.rollFrom} tick={i} format={format} />
          {m.unit && (
            <span className="ml-1.5 text-lg font-normal tracking-normal text-[#0D121B]/45">
              {m.unit}
            </span>
          )}
        </p>
        <div key={m.key} className="seg-in text-right">
          <p className="text-[13px] text-[#0D121B]/50">{m.sideLabel}</p>
          <p className="text-[17px] font-semibold leading-tight text-[#0D121B]">{m.sideValue}</p>
        </div>
      </div>

      {/* route */}
      <div className="mt-5 flex items-center gap-2.5">
        <span className="size-3 shrink-0 rounded-full border-2 border-[#0D121B] bg-white" />
        <div className="relative h-5 flex-1">
          <div
            className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(13,18,27,0.22) 1.25px, transparent 1.6px)",
              backgroundSize: "8px 6px",
              backgroundRepeat: "repeat-x",
              backgroundPosition: "center",
            }}
          />
          <div
            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#0A6CF0] transition-[left,width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ left: `${m.from * 100}%`, width: `${(m.to - m.from) * 100}%` }}
          />
          {m.mid && (
            <span
              className={`absolute left-1/2 top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full ring-4 transition-colors duration-500 ${nodeRing} ${midTone[m.mid.state]}`}
            >
              <Lock
                className={`absolute size-3.5 transition-opacity duration-300 ${m.mid.open ? "opacity-0" : "opacity-100"}`}
                strokeWidth={2.4}
                aria-hidden="true"
              />
              <LockOpen
                className={`absolute size-3.5 transition-opacity duration-300 ${m.mid.open ? "opacity-100" : "opacity-0"}`}
                strokeWidth={2.4}
                aria-hidden="true"
              />
            </span>
          )}
        </div>
        <span
          className={`grid size-3 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-500 ${
            m.end === "emerald" ? "scale-[1.6] bg-emerald-500 text-white" : "bg-[#0D121B]"
          }`}
        >
          {m.end === "emerald" && <Check className="size-2" strokeWidth={4} aria-hidden="true" />}
        </span>
      </div>

      {/* footer */}
      <div key={m.key + "-f"} className="seg-in mt-4 flex items-center justify-between gap-3 text-[13px]">
        <span className="min-w-0 font-medium text-[#0D121B]/85">{m.footLeft}</span>
        <span className="shrink-0 text-[#0D121B]/50">{m.footRight}</span>
      </div>

      <style>{`
        @keyframes seg-in {
          from { opacity: 0; transform: translateY(6px); filter: blur(3px); }
          to   { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        .seg-in { animation: seg-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) { .seg-in { animation: none; } }
      `}</style>
    </div>
  );
}