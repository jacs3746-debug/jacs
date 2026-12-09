"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Globe, MapPin, Search, X } from "lucide-react";
import { kindMeta, type Kind } from "./listings";
import {
  emptySearch,
  serviceText,
  stateText,
  states,
  themeKeyFor,
  usePresence,
  type SearchValue,
} from "./discover-bar";
import { AllIcon, ApartmentIcon, BouncerIcon, CarIcon } from "./service-icons";

/**
 * Phones and tablets: the Airbnb pattern, with JACS data.
 *
 *  - MobileSearchPill      "Start your search" (shows your picks once you have some). Sticks to the top.
 *  - MobileServiceChips    All / Bouncers & Security / Car Rentals / Apartment Rentals, scrolls sideways.
 *                          Tapping one picks that service (the pill shows it, and the sheet opens on it).
 *  - MobileSearchSheet     the full search: service tabs with little pictures on top, then a "Where?" card
 *                          (suggested states, searchable) and a "Name" card, "Clear all" and "Search" at the bottom.
 *                          Phones: full screen, slides up. Tablets (sm and up): a centred card that fades in.
 * Same data and same URL as the desktop bar. The desktop bar is not touched by this file.
 *
 * Service icons: glass TSX icons from ./service-icons (same style as your IconsRoom icons). The active tab / chip
 * plays its icon (class "ki-on"). Buttons use the JACS button recipe (gradient, hairline rings, tight shadow).
 */

const shortLabel = { guard: "Bouncers", car: "Cars", home: "Apartments" } as const;
const iconFor = { all: AllIcon, guard: BouncerIcon, car: CarIcon, home: ApartmentIcon } as const;

function ServiceIcon({ value, size, playing = false }: { value: "" | Kind; size: number; playing?: boolean }) {
  const Icon = iconFor[value ? themeKeyFor(value) : "all"];
  return <Icon size={size} className={playing ? "ki-on" : ""} />;
}

/* ---- the JACS button recipe (same construction as button.tsx) ---- */
const press =
  "relative inline-flex select-none items-center whitespace-nowrap font-medium antialiased outline-none " +
  "transition-[background-color,color,transform,scale,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";
const primary =
  "bg-[#C8F54A] text-[#0D121B] bg-[image:linear-gradient(rgba(255,255,255,0.28),rgba(255,255,255,0)_60%,rgba(0,0,0,0.04))] " +
  "shadow-[0_1px_3px_rgba(13,18,27,0.25),inset_0_1px_0_rgba(255,255,255,0.55),inset_0_0_0_1px_rgba(13,18,27,0.12)] " +
  "hover:bg-[#D6FA6E] focus-visible:outline-[#0D121B]";
const dark =
  "bg-[#0D121B] text-[#F2F5F9] bg-[image:linear-gradient(rgba(255,255,255,0.016),rgba(0,0,0,0.01))] " +
  "shadow-[0_1px_3px_rgba(0,0,0,0.2),inset_0_1px_0_rgba(255,255,255,0.04),inset_0_0_0_1px_rgba(255,255,255,0.1)] " +
  "hover:bg-[#1A2230] focus-visible:outline-white";
// white version of the same recipe, for search bars and filter buttons on the light page
const light =
  "bg-white text-[#0D121B] bg-[image:linear-gradient(rgba(255,255,255,0.9),rgba(13,18,27,0.03))] " +
  "shadow-[0_1px_3px_rgba(13,18,27,0.14),inset_0_1px_0_rgba(255,255,255,1),inset_0_0_0_1px_rgba(13,18,27,0.1)] " +
  "hover:bg-[#F7FAFF] focus-visible:outline-[#0A6CF0]";

// thin shadow for the white cards in the sheet
const thin = "shadow-[0_1px_3px_rgba(13,18,27,0.14),inset_0_0_0_1px_rgba(13,18,27,0.06)]";

function hrefFor(v: SearchValue) {
  const p = new URLSearchParams();
  if (v.q.trim()) p.set("q", v.q.trim());
  if (v.city) p.set("city", v.city);
  const qs = p.toString();
  const base = v.service ? kindMeta[v.service].href : "/app";
  return `${base}${qs ? `?${qs}` : ""}#explore`;
}

const kinds = Object.keys(kindMeta) as Kind[];

/* ------------------------------------------------------------------ */
/* the pill and the chips, in the page                                  */
/* ------------------------------------------------------------------ */

export function MobileSearchPill({ value, onOpen }: { value: SearchValue; onOpen: () => void }) {
  const parts: string[] = [];
  if (value.service) parts.push(serviceText(value));
  if (value.city) parts.push(stateText(value));
  if (value.q.trim()) parts.push(`“${value.q.trim()}”`);
  const filled = parts.length > 0;

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={filled ? `Search: ${parts.join(", ")}. Change` : "Start your search"}
      className={`${press} ${light} mx-auto h-12 w-full max-w-2xl justify-center gap-2.5 rounded-2xl px-5 text-[15px]`}
    >
      <Search className="size-[18px] shrink-0" strokeWidth={2.4} aria-hidden="true" />
      <span className="min-w-0 truncate font-medium">{filled ? parts.join(" · ") : "Start your search"}</span>
    </button>
  );
}

export function MobileServiceChips({
  value,
  onChange,
}: {
  value: "" | Kind;
  onChange: (v: "" | Kind) => void;
}) {
  const items: { value: "" | Kind; label: string }[] = [
    { value: "", label: "All" },
    ...kinds.map((k) => ({ value: k as "" | Kind, label: kindMeta[k].plural })),
  ];
  return (
    <div className="-mx-3 overflow-x-auto px-3 py-1.5 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden">
      <ul className="mx-auto flex w-max gap-2" role="group" aria-label="Service">
        {items.map((it) => {
          const on = value === it.value;
          return (
            <li key={it.value || "all"}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onChange(it.value)}
                className={`${press} h-10 gap-2 rounded-[14px] pl-2 pr-3.5 text-[14px] ${on ? dark : light}`}
              >
                <ServiceIcon value={it.value} size={26} playing={on} />
                {it.label}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* the sheet                                                            */
/* ------------------------------------------------------------------ */

const suggested = ["Abuja", "Lagos", "Rivers", "Oyo", "Kano", "Enugu"];

type Row =
  | { kind: "label"; text: string }
  | { kind: "row"; value: string; label: string; sub: string; any?: boolean };

export function MobileSearchSheet({
  open,
  onClose,
  value,
  onChange,
}: {
  open: boolean;
  onClose: () => void;
  value: SearchValue;
  onChange: (v: SearchValue) => void;
}) {
  const router = useRouter();
  const { mounted, shown } = usePresence(open, 320);
  const [step, setStep] = useState<"where" | "name">("where");
  const [text, setText] = useState("");
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (open) {
      setStep("where");
      setText("");
    }
  }, [open]);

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

  const rows = useMemo<Row[]>(() => {
    const t = text.trim().toLowerCase();
    const toRow = (s: (typeof states)[number]): Row => ({ kind: "row", value: s.value, label: s.label, sub: s.zone });
    if (t) return states.filter((s) => `${s.label} ${s.zone}`.toLowerCase().includes(t)).map(toRow);
    const sug = suggested.map((v) => states.find((s) => s.value === v)).filter(Boolean) as typeof states;
    const rest = states.filter((s) => !suggested.includes(s.value));
    return [
      { kind: "row", value: "", label: "Any state", sub: "All of Nigeria", any: true },
      { kind: "label", text: "Suggested states" },
      ...sug.map(toRow),
      { kind: "label", text: "All states" },
      ...rest.map(toRow),
    ];
  }, [text]);

  const count = [value.service, value.city, value.q.trim()].filter(Boolean).length;
  const go = () => {
    router.push(hrefFor(value));
    onClose();
  };

  if (!mounted) return null;

  const tabs: { value: "" | Kind; label: string }[] = [
    { value: "", label: "All" },
    ...kinds.map((k) => ({ value: k as "" | Kind, label: shortLabel[themeKeyFor(k)] })),
  ];

  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Search">
      {/* tablets: the page dims behind the card */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`absolute inset-0 bg-[#0D121B]/40 transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      />

      {/* phones: full screen, slides up. Tablets: centred card, fades and scales in */}
      <div
        className={`absolute inset-0 flex flex-col bg-[#F1F6FD] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:inset-auto sm:left-1/2 sm:top-1/2 sm:h-[min(46rem,92dvh)] sm:w-[34rem] sm:max-w-[calc(100vw-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:overflow-hidden sm:rounded-[28px] ${
          shown ? "translate-y-0 opacity-100 sm:scale-100" : "translate-y-full opacity-0 sm:scale-95"
        }`}
      >
        {/* service tabs + close */}
        <div className="flex items-start gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
          <div role="tablist" aria-label="Service" className="flex min-w-0 flex-1 justify-between gap-1">
            {tabs.map((t) => {
              const on = value.service === t.value;
              return (
                <button
                  key={t.value || "all"}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => onChange({ ...value, service: t.value })}
                  className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl pb-1 pt-1 outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
                >
                  <span className={`transition-opacity duration-150 ${on ? "opacity-100" : "opacity-75"}`}>
                    <ServiceIcon value={t.value} size={38} playing={on} />
                  </span>
                  <span className="flex flex-col items-center">
                    <span className={`text-[12px] ${on ? "font-semibold text-[#0D121B]" : "font-medium text-[#0D121B]/60"}`}>
                      {t.label}
                    </span>
                    <span className={`mt-1 h-0.5 w-full rounded-full ${on ? "bg-[#0D121B]" : "bg-transparent"}`} />
                  </span>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`${press} ${light} size-10 shrink-0 justify-center rounded-xl`}
          >
            <X className="size-[18px]" strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>

        {/* the two cards: one open at a time */}
        <div className="flex min-h-0 flex-1 flex-col gap-3 px-3 pb-3 pt-3 sm:px-5">
          {step === "where" ? (
            <section className={`flex min-h-0 flex-1 flex-col overflow-hidden rounded-[24px] bg-white p-5 pb-0 ${thin}`}>
              <h2 className="text-[22px] font-bold tracking-[-0.03em] text-[#0D121B]">Where?</h2>
              <label className="mt-4 flex h-12 shrink-0 items-center gap-3 rounded-xl border border-[#0D121B]/40 px-3.5 focus-within:border-[#0D121B] focus-within:ring-1 focus-within:ring-[#0D121B]">
                <Search className="size-[18px] shrink-0 text-[#0D121B]" strokeWidth={2.2} aria-hidden="true" />
                <span className="sr-only">Search states</span>
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Search states"
                  autoComplete="off"
                  className="min-w-0 flex-1 bg-transparent text-[15px] text-[#0D121B] outline-none placeholder:text-[#0D121B]/55"
                />
              </label>

              <div className="relative mt-3 min-h-0 flex-1">
                <ul role="listbox" aria-label="States" className="h-full overflow-y-auto overscroll-contain pb-10">
                  {rows.map((r, i) =>
                    r.kind === "label" ? (
                      <li key={`l${i}`} role="presentation" className="pb-1 pt-3 text-[13px] font-medium text-[#0D121B]/60 first:pt-0">
                        {r.text}
                      </li>
                    ) : (
                      <li key={r.value || "any"} role="presentation">
                        <button
                          type="button"
                          role="option"
                          aria-selected={value.city === r.value}
                          onClick={() => {
                            onChange({ ...value, city: r.value });
                            setStep("name");
                          }}
                          className="flex w-full items-center gap-4 rounded-xl py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0A6CF0] active:bg-[#F1F6FD]"
                        >
                          <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#E6EEFB] text-[#0A6CF0]">
                            {r.any ? (
                              <Globe className="size-6" strokeWidth={1.8} aria-hidden="true" />
                            ) : (
                              <MapPin className="size-6" strokeWidth={1.8} aria-hidden="true" />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[15px] font-medium text-[#0D121B]">{r.label}</span>
                            <span className="block truncate text-[14px] text-[#0D121B]/55">{r.sub}</span>
                          </span>
                          {value.city === r.value ? (
                            <Check className="size-5 shrink-0 text-[#0A6CF0]" strokeWidth={2.6} aria-hidden="true" />
                          ) : null}
                        </button>
                      </li>
                    ),
                  )}
                  {rows.length === 0 ? (
                    <li className="py-8 text-center text-[14px] text-[#0D121B]/55">No state matches “{text}”.</li>
                  ) : null}
                </ul>
                {/* "there is more below" fade and chevron */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 grid h-10 place-items-end justify-items-center bg-gradient-to-t from-white via-white/90 to-transparent pb-1.5">
                  <ChevronDown className="size-4 text-[#0D121B]/55" strokeWidth={2.2} aria-hidden="true" />
                </div>
              </div>
            </section>
          ) : (
            <button
              type="button"
              onClick={() => setStep("where")}
              className={`${press} ${light} h-14 w-full shrink-0 justify-between rounded-[18px] px-5 text-[15px]`}
            >
              <span className="font-medium text-[#0D121B]/60">Where</span>
              <span className="min-w-0 truncate pl-4 font-semibold text-[#0D121B]">
                {value.city ? stateText(value) : "Add state"}
              </span>
            </button>
          )}

          {step === "name" ? (
            <section className={`shrink-0 rounded-[24px] bg-white p-5 ${thin}`}>
              <h2 className="text-[22px] font-bold tracking-[-0.03em] text-[#0D121B]">Called?</h2>
              <label className="mt-4 flex h-12 items-center gap-3 rounded-xl border border-[#0D121B]/40 px-3.5 focus-within:border-[#0D121B] focus-within:ring-1 focus-within:ring-[#0D121B]">
                <Search className="size-[18px] shrink-0 text-[#0D121B]" strokeWidth={2.2} aria-hidden="true" />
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
                  className="min-w-0 flex-1 bg-transparent text-[15px] text-[#0D121B] outline-none placeholder:text-[#0D121B]/55"
                />
                {value.q ? (
                  <button
                    type="button"
                    aria-label="Clear name"
                    onClick={() => onChange({ ...value, q: "" })}
                    className="grid size-6 shrink-0 place-items-center rounded-md bg-[#0D121B]/10 text-[#0D121B]/70 outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
                  >
                    <X className="size-3.5" strokeWidth={2.6} aria-hidden="true" />
                  </button>
                ) : null}
              </label>
            </section>
          ) : (
            <button
              type="button"
              onClick={() => setStep("name")}
              className={`${press} ${light} h-14 w-full shrink-0 justify-between rounded-[18px] px-5 text-[15px]`}
            >
              <span className="font-medium text-[#0D121B]/60">Called</span>
              <span className="min-w-0 truncate pl-4 font-semibold text-[#0D121B]">
                {value.q.trim() || "Add name or partner"}
              </span>
            </button>
          )}
        </div>

        {/* bottom bar */}
        <div className="flex items-center justify-between gap-3 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2">
          <button
            type="button"
            onClick={() => {
              onChange(emptySearch);
              setStep("where");
              setText("");
            }}
            disabled={count === 0}
            className="text-[15px] font-semibold text-[#0D121B] underline underline-offset-4 outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-[#0A6CF0] disabled:no-underline disabled:opacity-35"
          >
            Clear all
          </button>
          <button
            type="button"
            onClick={go}
            className={`${press} ${primary} h-11 justify-center gap-2 rounded-[14px] px-5 text-[15px]`}
          >
            <Search className="size-[18px]" strokeWidth={2.5} aria-hidden="true" />
            {count ? "Search" : "Show all"}
          </button>
        </div>
      </div>
    </div>
  );
}