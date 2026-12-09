"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { kindMeta } from "./listings";
import {
  dotFor,
  emptySearch,
  serviceText,
  ServicePanel,
  StatePanel,
  stateText,
  usePresence,
  type SearchValue,
} from "./discover-bar";

/**
 * Phones. The desktop sentence, stacked:
 *
 *    I need   [ Any service  v ]
 *    in       [ Any state    v ]
 *    called   [ Name or partner ]
 *             [   Find it  -> ]
 *
 *  - MobileSearchCard: the stacked sentence, sits in the page under the headline. The name is typed
 *    right there. Tapping Service or State opens the sheet on that step.
 *  - MobileSearchPill: a slim navy pill that the header shows once the card has scrolled away.
 *  - MobileSearchSheet: full-height sheet with the same steps as the desktop bar (the 2x2 service cards,
 *    the state list, the name). Picking a service opens State.
 * Same data and same URL as the desktop bar.
 */

export type Step = "service" | "city" | "q";

const word = "text-[15px] font-medium tracking-[-0.01em] text-white";

// the lime button, same recipe everywhere
const lime =
  "bg-[#C8F54A] text-[#0D121B] bg-[image:linear-gradient(rgba(255,255,255,0.28),rgba(255,255,255,0)_60%,rgba(0,0,0,0.04))] " +
  "shadow-[0_1px_3px_rgba(13,18,27,0.25),inset_0_1px_0_rgba(255,255,255,0.55),inset_0_0_0_1px_rgba(13,18,27,0.12)] " +
  "hover:bg-[#D6FA6E] focus-visible:outline-[#0D121B]";
const limeBase =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[14px] px-5 text-[15px] font-semibold outline-none transition-[transform,background-color] duration-150 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ";

function hrefFor(v: SearchValue) {
  const p = new URLSearchParams();
  if (v.q.trim()) p.set("q", v.q.trim());
  if (v.city) p.set("city", v.city);
  const qs = p.toString();
  const base = v.service ? kindMeta[v.service].href : "/app";
  return `${base}${qs ? `?${qs}` : ""}#explore`;
}

/* ------------------------------------------------------------------ */

export function MobileSearchCard({
  value,
  onChange,
  onOpen,
}: {
  value: SearchValue;
  onChange: (v: SearchValue) => void;
  onOpen: (step: "service" | "city") => void;
}) {
  const router = useRouter();
  const hasAny = !!(value.service || value.city || value.q.trim());

  const row = (label: string, step: "service" | "city", text: string, set: boolean, dot?: string) => (
    <div className="grid grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-2">
      <span className={word}>{label}</span>
      <button
        type="button"
        onClick={() => onOpen(step)}
        aria-label={`${step === "service" ? "Service" : "State"}: ${text}. Change`}
        className="flex h-11 min-w-0 items-center gap-2.5 rounded-[14px] bg-white px-3.5 text-left text-[15px] outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-[#C8F54A] active:scale-[0.99]"
      >
        {dot ? <span aria-hidden="true" className={`size-2.5 shrink-0 rounded-full ${dot}`} /> : null}
        <span className={`min-w-0 flex-1 truncate ${set ? "font-semibold text-[#0D121B]" : "font-medium text-[#0D121B]/50"}`}>
          {text}
        </span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-[#0D121B]/40" />
      </button>
    </div>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(hrefFor(value));
      }}
      className="space-y-2 rounded-[20px] bg-[#0A6CF0] bg-[image:linear-gradient(rgba(255,255,255,0.16),rgba(255,255,255,0)_60%,rgba(0,0,0,0.06))] p-2 shadow-[0_1px_3px_rgba(6,40,110,0.3),inset_0_1px_0_rgba(255,255,255,0.3),inset_0_0_0_1px_rgba(255,255,255,0.18)]"
    >
      {row("I need", "service", serviceText(value), !!value.service, value.service ? dotFor(value.service) : undefined)}
      {row("in", "city", stateText(value), !!value.city)}

      <div className="grid grid-cols-[3.75rem_minmax(0,1fr)] items-center gap-2">
        <span className={word}>called</span>
        <label className="flex h-11 min-w-0 items-center gap-2.5 rounded-[14px] bg-white px-3.5 focus-within:ring-2 focus-within:ring-[#C8F54A]">
          <Search aria-hidden="true" className="size-4 shrink-0 text-[#0D121B]/40" />
          <span className="sr-only">Name or partner</span>
          <input
            value={value.q}
            onChange={(e) => onChange({ ...value, q: e.target.value })}
            enterKeyHint="search"
            placeholder="Name or partner"
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-[#0D121B] outline-none placeholder:font-medium placeholder:text-[#0D121B]/50"
          />
          {value.q ? (
            <button
              type="button"
              aria-label="Clear name"
              onClick={() => onChange({ ...value, q: "" })}
              className="grid size-6 shrink-0 place-items-center rounded-md bg-[#0D121B]/10 text-[#0D121B]/70 outline-none focus-visible:ring-2 focus-visible:ring-[#C8F54A]"
            >
              <X className="size-3.5" strokeWidth={2.6} aria-hidden="true" />
            </button>
          ) : null}
        </label>
      </div>

      <button type="submit" className={`${limeBase}${lime} w-full`}>
        {hasAny ? "Find it" : "Show all"}
        <ArrowRight className="size-[18px]" strokeWidth={2.4} aria-hidden="true" />
      </button>
    </form>
  );
}

/** slim navy pill: shown by the header once the card has scrolled out of view */
export function MobileSearchPill({ value, onOpen }: { value: SearchValue; onOpen: () => void }) {
  const count = [value.service, value.city, value.q.trim()].filter(Boolean).length;
  const parts = [value.service ? serviceText(value) : "Any service", value.city ? stateText(value) : "Any state"];
  if (value.q.trim()) parts.push(`“${value.q.trim()}”`);

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Find a service. ${parts.join(", ")}. ${count ? `${count} filters on.` : ""} Open filters`}
      className="flex h-12 w-full items-center gap-3 rounded-2xl bg-[#0D121B] pl-1.5 pr-1.5 text-left text-white outline-none ring-1 ring-white/10 transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-[#0A6CF0] active:scale-[0.985]"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#C8F54A] text-[#0D121B]">
        <Search className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold">{parts.join(" · ")}</span>
      <span className="relative grid size-9 shrink-0 place-items-center rounded-xl bg-white/10">
        <SlidersHorizontal className="size-[18px]" strokeWidth={2.2} aria-hidden="true" />
        {count > 0 ? (
          <span className="absolute -right-1 -top-1 grid size-[18px] place-items-center rounded-full bg-[#C8F54A] text-[10px] font-bold text-[#0D121B]">
            {count}
          </span>
        ) : null}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */

function StepCard({
  label,
  summary,
  set,
  open,
  onToggle,
  children,
}: {
  label: string;
  summary: string;
  set: boolean;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section
      className={`overflow-hidden rounded-[18px] bg-white transition-shadow duration-200 ${
        open ? "ring-2 ring-[#0A6CF0]" : "ring-1 ring-[#0D121B]/10"
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left outline-none focus-visible:bg-[#F1F6FD]"
      >
        <span className="text-sm font-bold text-[#0D121B]">{label}</span>
        <span className="flex min-w-0 items-center gap-2">
          {!open ? (
            <span className={`truncate text-sm ${set ? "font-semibold text-[#0D121B]" : "text-[#0D121B]/55"}`}>
              {summary}
            </span>
          ) : null}
          <ChevronDown
            aria-hidden="true"
            className={`size-4 shrink-0 text-[#0D121B]/50 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>
      {open ? <div className="jacs-step-in px-3 pb-3">{children}</div> : null}
    </section>
  );
}

export function MobileSearchSheet({
  open,
  onClose,
  value,
  onChange,
  step: startStep = "service",
}: {
  open: boolean;
  onClose: () => void;
  value: SearchValue;
  onChange: (v: SearchValue) => void;
  step?: Step;
}) {
  const router = useRouter();
  const { mounted, shown } = usePresence(open, 320);
  const [step, setStep] = useState<Step | null>(startStep);
  const focusRef = useRef(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (open) setStep(startStep);
  }, [open, startStep]);

  // lock the page behind, close on Escape
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const count = [value.service, value.city, value.q.trim()].filter(Boolean).length;

  const go = () => {
    router.push(hrefFor(value));
    onClose();
  };

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Find a service">
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-[#0D121B]/50 transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      />

      <div
        className={`absolute inset-x-0 bottom-0 flex h-[92dvh] flex-col rounded-t-[24px] bg-[#F1F6FD] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          shown ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex items-center justify-between px-3 pb-2 pt-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 place-items-center rounded-xl bg-white text-[#0D121B] outline-none ring-1 ring-[#0D121B]/10 focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
          >
            <X className="size-[18px]" strokeWidth={2.4} aria-hidden="true" />
          </button>
          <p className="text-base font-bold tracking-[-0.02em] text-[#0D121B]">Find a service</p>
          <span className="size-10" aria-hidden="true" />
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-3 pb-4 pt-1">
          <StepCard
            label="I need"
            summary={serviceText(value)}
            set={!!value.service}
            open={step === "service"}
            onToggle={() => setStep(step === "service" ? null : "service")}
          >
            <ServicePanel
              id="m-service-list"
              labelledBy="m-service-btn"
              current={value.service}
              focusRef={focusRef}
              onPick={(val) => {
                onChange({ ...value, service: val as SearchValue["service"] });
                setStep("city");
              }}
            />
          </StepCard>

          <StepCard
            label="In"
            summary={stateText(value)}
            set={!!value.city}
            open={step === "city"}
            onToggle={() => setStep(step === "city" ? null : "city")}
          >
            <StatePanel
              id="m-city-list"
              labelledBy="m-city-btn"
              current={value.city}
              focusRef={focusRef}
              onPick={(val) => {
                onChange({ ...value, city: val });
                setStep("q");
              }}
            />
          </StepCard>

          <StepCard
            label="Called"
            summary={value.q.trim() || "Name or partner"}
            set={!!value.q.trim()}
            open={step === "q"}
            onToggle={() => setStep(step === "q" ? null : "q")}
          >
            <label className="flex h-12 items-center gap-2.5 rounded-[14px] bg-[#F1F6FD] px-4 focus-within:ring-2 focus-within:ring-[#0A6CF0]">
              <span className="sr-only">Name or partner</span>
              <input
                value={value.q}
                onChange={(e) => onChange({ ...value, q: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    go();
                  }
                }}
                enterKeyHint="search"
                placeholder="Name or partner"
                autoComplete="off"
                className="w-full bg-transparent text-[15px] font-semibold text-[#0D121B] outline-none placeholder:font-medium placeholder:text-[#0D121B]/55"
              />
            </label>
          </StepCard>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-[#0D121B]/10 bg-white px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
          <button
            type="button"
            onClick={() => {
              onChange(emptySearch);
              setStep("service");
            }}
            disabled={count === 0}
            className="text-sm font-semibold text-[#0D121B] underline underline-offset-4 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-[#0A6CF0] disabled:no-underline disabled:opacity-35"
          >
            Clear all
          </button>
          <button type="button" onClick={go} className={`${limeBase}${lime} px-7`}>
            <Search className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
            {count ? "Find it" : "Show all"}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes jacs-step-in { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .jacs-step-in { animation: jacs-step-in 0.22s ease both; }
        @media (prefers-reduced-motion: reduce) { .jacs-step-in { animation: none; } }
      `}</style>
    </div>
  );
}