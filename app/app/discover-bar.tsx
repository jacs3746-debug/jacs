"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type CSSProperties,
} from "react";
import { ArrowRight, Check, ChevronDown, Search, X } from "lucide-react";
import Image from "next/image";
import { kindMeta, type Kind } from "./listings";

/* ------------------------------------------------------------------ */
/* shared bits (the header imports these for the compact sticky pill)  */
/* ------------------------------------------------------------------ */

export type SearchValue = { service: "" | Kind; city: string; q: string };
export const emptySearch: SearchValue = { service: "", city: "", q: "" };
export type Field = "service" | "city" | "q";

/**
 * All 36 states + the FCT, with their geopolitical zone.
 * The URL param stays `city` (so Explorer keeps working); its value is the state name.
 * The FCT keeps the value "Abuja" so it matches what your listings already use.
 */
export const states = [
  { value: "Abia", label: "Abia", zone: "South East" },
  { value: "Abuja", label: "Abuja (FCT)", zone: "North Central" },
  { value: "Adamawa", label: "Adamawa", zone: "North East" },
  { value: "Akwa Ibom", label: "Akwa Ibom", zone: "South South" },
  { value: "Anambra", label: "Anambra", zone: "South East" },
  { value: "Bauchi", label: "Bauchi", zone: "North East" },
  { value: "Bayelsa", label: "Bayelsa", zone: "South South" },
  { value: "Benue", label: "Benue", zone: "North Central" },
  { value: "Borno", label: "Borno", zone: "North East" },
  { value: "Cross River", label: "Cross River", zone: "South South" },
  { value: "Delta", label: "Delta", zone: "South South" },
  { value: "Ebonyi", label: "Ebonyi", zone: "South East" },
  { value: "Edo", label: "Edo", zone: "South South" },
  { value: "Ekiti", label: "Ekiti", zone: "South West" },
  { value: "Enugu", label: "Enugu", zone: "South East" },
  { value: "Gombe", label: "Gombe", zone: "North East" },
  { value: "Imo", label: "Imo", zone: "South East" },
  { value: "Jigawa", label: "Jigawa", zone: "North West" },
  { value: "Kaduna", label: "Kaduna", zone: "North West" },
  { value: "Kano", label: "Kano", zone: "North West" },
  { value: "Katsina", label: "Katsina", zone: "North West" },
  { value: "Kebbi", label: "Kebbi", zone: "North West" },
  { value: "Kogi", label: "Kogi", zone: "North Central" },
  { value: "Kwara", label: "Kwara", zone: "North Central" },
  { value: "Lagos", label: "Lagos", zone: "South West" },
  { value: "Nasarawa", label: "Nasarawa", zone: "North Central" },
  { value: "Niger", label: "Niger", zone: "North Central" },
  { value: "Ogun", label: "Ogun", zone: "South West" },
  { value: "Ondo", label: "Ondo", zone: "South West" },
  { value: "Osun", label: "Osun", zone: "South West" },
  { value: "Oyo", label: "Oyo", zone: "South West" },
  { value: "Plateau", label: "Plateau", zone: "North Central" },
  { value: "Rivers", label: "Rivers", zone: "South South" },
  { value: "Sokoto", label: "Sokoto", zone: "North West" },
  { value: "Taraba", label: "Taraba", zone: "North East" },
  { value: "Yobe", label: "Yobe", zone: "North East" },
  { value: "Zamfara", label: "Zamfara", zone: "North West" },
];

const popular = ["Abuja", "Lagos", "Rivers", "Oyo", "Kano", "Enugu"];

export const serviceText = (v: SearchValue) => (v.service ? kindMeta[v.service].plural : "Any service");
export const stateText = (v: SearchValue) => states.find((s) => s.value === v.city)?.label ?? (v.city || "Any state");

/** Keeps something mounted while it animates out. `shown` flips one frame after mount, so CSS can transition. */
export function usePresence(open: boolean, ms = 180) {
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const t = setTimeout(() => setMounted(false), ms);
    return () => clearTimeout(t);
  }, [open, ms]);
  return { mounted, shown };
}

const ease = "ease-[cubic-bezier(0.22,1,0.36,1)]";

/* arrow keys move between everything marked data-nav inside a panel */
function navKeys(e: ReactKeyboardEvent<HTMLElement>) {
  const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>("[data-nav]"));
  if (!items.length) return;
  const i = items.indexOf(document.activeElement as HTMLElement);
  const inInput = (e.target as HTMLElement).tagName === "INPUT";
  let n = -1;
  if (e.key === "ArrowDown") n = i < 0 ? 0 : Math.min(i + 1, items.length - 1);
  else if (e.key === "ArrowUp") n = Math.max(i - 1, 0);
  else if (!inInput && e.key === "Home") n = 0;
  else if (!inInput && e.key === "End") n = items.length - 1;
  if (n >= 0) {
    e.preventDefault();
    items[n].focus();
    items[n].scrollIntoView?.({ block: "nearest" });
  }
}

/* ------------------------------------------------------------------ */
/* service panel: three little JACS cards, like the Services section   */
/* ------------------------------------------------------------------ */

type Theme = {
  title: string;
  bg: string; // flat colour
  text: string;
  badge: string; // the little "selected" tick
  imgs: { src: string; w: string }[]; // small picture, bottom right (swap the src for your own)
};

export type ThemeKey = "guard" | "car" | "home";

const themes: Record<ThemeKey | "all", Theme> = {
  all: {
    title: "All services",
    bg: "bg-[#E6EEFB]",
    text: "text-[#0D121B]",
    badge: "bg-[#0D121B] text-white",
    imgs: [
      { src: "/vector-bouncer.png", w: "w-7" },
      { src: "/car5.png", w: "w-10" },
      { src: "/vector-house.png", w: "w-9" },
    ],
  },
  guard: {
    title: "Bouncers & Security",
    bg: "bg-[#0D121B]",
    text: "text-white",
    badge: "bg-white text-[#0D121B]",
    imgs: [{ src: "/vector-bouncer.png", w: "w-10" }],
  },
  car: {
    title: "Car Rentals",
    bg: "bg-[#0A6CF0]",
    text: "text-white",
    badge: "bg-white text-[#0A6CF0]",
    imgs: [{ src: "/car5.png", w: "w-[5.5rem]" }],
  },
  home: {
    title: "Apartment Rentals",
    bg: "bg-[#C8F54A]",
    text: "text-[#0D121B]",
    badge: "bg-[#0D121B] text-white",
    imgs: [{ src: "/vector-house.png", w: "w-14" }],
  },
};

/** which of the three looks a service uses (the header stickers and the dots use this too) */
export function themeKeyFor(kind: Kind): ThemeKey {
  const s = `${kind} ${kindMeta[kind].plural}`.toLowerCase();
  if (/bounc|secur|guard/.test(s)) return "guard";
  if (/car|ride|vehicle/.test(s)) return "car";
  return "home";
}

function themeFor(kind: Kind): Theme {
  return themes[themeKeyFor(kind)];
}

/** the small colour dot that goes next to a chosen service */
export function dotFor(kind: Kind): string {
  const k = themeKeyFor(kind);
  return k === "guard" ? "bg-[#0D121B]" : k === "car" ? "bg-[#0A6CF0]" : "bg-[#C8F54A] ring-1 ring-[#0D121B]/20";
}

export function ServicePanel({
  id,
  labelledBy,
  current,
  onPick,
  focusRef,
}: {
  id: string;
  labelledBy: string;
  current: string;
  onPick: (v: string) => void;
  focusRef: MutableRefObject<boolean>;
}) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!focusRef.current) return;
    focusRef.current = false;
    box.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
  }, [focusRef]);

  const kinds = Object.keys(kindMeta) as Kind[];
  const cards: { value: "" | Kind; t: Theme }[] = [
    { value: "", t: themes.all },
    ...kinds.map((k) => ({ value: k as "" | Kind, t: themeFor(k) })),
  ];

  return (
    <div ref={box} id={id} role="listbox" aria-labelledby={labelledBy} onKeyDown={navKeys}>
      <div className="grid grid-cols-2 gap-2">
        {cards.map(({ value, t }) => {
          const sel = current === value;
          return (
            <button
              key={value || "all"}
              type="button"
              role="option"
              aria-selected={sel}
              aria-label={t.title}
              data-nav
              onClick={() => onPick(value)}
              className={`relative flex h-[6.5rem] flex-col items-start rounded-[14px] p-3.5 text-left outline-none transition-[transform,filter] duration-200 hover:brightness-[1.05] focus-visible:ring-2 focus-visible:ring-[#0A6CF0] focus-visible:ring-offset-2 active:scale-[0.985] ${t.bg} ${t.text} ${
                sel ? "ring-2 ring-[#0A6CF0] ring-offset-2" : ""
              }`}
            >
              <span className="block max-w-[88%] text-[16px] font-medium uppercase leading-[1.1] tracking-[0.005em]">{t.title}</span>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-3 flex h-11 items-end justify-end -space-x-1"
              >
                {t.imgs.map((i) => (
                  <span key={i.src} className={`relative block h-full ${i.w}`}>
                    <Image src={i.src} alt="" fill sizes="96px" className="select-none object-contain object-right-bottom" />
                  </span>
                ))}
              </span>

              {sel ? (
                <span className={`absolute bottom-3 left-3.5 grid size-5 place-items-center rounded-full ${t.badge}`}>
                  <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* state panel: all 36 states + FCT, searchable, grouped A to Z        */
/* ------------------------------------------------------------------ */

export function StatePanel({
  id,
  labelledBy,
  current,
  onPick,
  focusRef,
}: {
  id: string;
  labelledBy: string;
  current: string;
  onPick: (v: string) => void;
  focusRef: MutableRefObject<boolean>;
}) {
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");

  useEffect(() => {
    // desktop: ready to type. Phones: do not pop the keyboard open.
    if (window.matchMedia("(min-width: 640px)").matches && !focusRef.current) input.current?.focus();
    if (focusRef.current) {
      focusRef.current = false;
      box.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    }
  }, [focusRef]);

  const t = text.trim().toLowerCase();
  const list = useMemo(
    () => states.filter((s) => !t || `${s.label} ${s.zone}`.toLowerCase().includes(t)),
    [t],
  );
  const groups = useMemo(() => {
    const g: { letter: string; items: typeof states }[] = [];
    for (const s of list) {
      const letter = s.label[0];
      const last = g[g.length - 1];
      if (last && last.letter === letter) last.items.push(s);
      else g.push({ letter, items: [s] });
    }
    return g;
  }, [list]);

  const row = (value: string, label: string, zone: string) => {
    const sel = current === value;
    return (
      <button
        key={value || "any"}
        type="button"
        role="option"
        aria-selected={sel}
        data-nav
        onClick={() => onPick(value)}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-1.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0A6CF0] ${
          sel ? "bg-[#0D121B] text-white" : "text-[#0D121B] hover:bg-[#F1F6FD]"
        }`}
      >
        <span className="flex-1 text-[14px] font-medium">{label}</span>
        <span className={`text-xs ${sel ? "text-white/60" : "text-[#0D121B]/45"}`}>{zone}</span>
        {sel ? <Check className="size-4 shrink-0 text-[#C8F54A]" strokeWidth={2.8} aria-hidden="true" /> : null}
      </button>
    );
  };

  return (
    <div ref={box} onKeyDown={navKeys}>
      <label className="flex h-10 items-center gap-2.5 rounded-[14px] bg-[#F1F6FD] px-3.5 focus-within:ring-2 focus-within:ring-[#0A6CF0]">
        <Search className="size-4 shrink-0 text-[#0D121B]/50" aria-hidden="true" />
        <span className="sr-only">Search states</span>
        <input
          ref={input}
          data-nav
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search all 36 states + FCT"
          autoComplete="off"
          className="w-full bg-transparent text-[15px] font-medium text-[#0D121B] outline-none placeholder:font-medium placeholder:text-[#0D121B]/45"
        />
      </label>

      {!t ? (
        <div className="mt-3 px-1">
          <p className="mb-2 text-xs font-medium text-[#0D121B]/55">Popular</p>
          <div className="flex flex-wrap gap-1.5">
            {popular.map((p) => {
              const s = states.find((x) => x.value === p)!;
              const on = current === p;
              return (
                <button
                  key={p}
                  type="button"
                  data-nav
                  aria-pressed={on}
                  onClick={() => onPick(p)}
                  className={`h-8 rounded-[10px] px-3.5 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0A6CF0] ${
                    on ? "bg-[#C8F54A] text-[#0D121B]" : "bg-[#F1F6FD] text-[#0D121B] hover:bg-[#E3EDFB]"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <div id={id} role="listbox" aria-labelledby={labelledBy} className="mt-3 max-h-[15rem] overflow-y-auto pr-1 sm:max-h-[17rem]">
        {!t ? row("", "Any state", "All of Nigeria") : null}
        {groups.map((g) => (
          <div key={g.letter}>
            <p aria-hidden="true" className="sticky top-0 z-10 bg-white px-3 pb-1 pt-2 text-xs font-medium text-[#0A6CF0]">
              {g.letter}
            </p>
            {g.items.map((s) => row(s.value, s.label, s.zone))}
          </div>
        ))}
        {list.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-[#0D121B]/55">
            No state matches “{text}”.
          </p>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* the search bar: a sentence you fill in                              */
/* ------------------------------------------------------------------ */

const fieldText = "text-[15px] tracking-[-0.01em]";
const chipBase = `relative inline-flex h-10 min-w-0 items-center gap-2 rounded-[14px] px-3.5 outline-none transition-[background-color,box-shadow] duration-200 ${ease} focus-visible:ring-2 focus-visible:ring-[#C8F54A]`;
const chipOn = "bg-white ring-2 ring-[#C8F54A]";
const chipOff = "bg-white hover:bg-[#F7FAFF]";

// the bar: brand blue with the same thin shadow recipe as the buttons
const barSkin =
  "bg-[#0A6CF0] bg-[image:linear-gradient(rgba(255,255,255,0.16),rgba(255,255,255,0)_60%,rgba(0,0,0,0.06))] " +
  "shadow-[0_1px_3px_rgba(6,40,110,0.3),inset_0_1px_0_rgba(255,255,255,0.3),inset_0_0_0_1px_rgba(255,255,255,0.18)]";

/**
 * Sentence-style search: "I need [service] in [state] called [name]  (Find it)".
 *  - brand-blue bar with the thin button shadow. Each blank is a white 40px chip, the active one gets a lime ring
 *  - the bar fills whatever width its parent gives it; the name field stretches to take the slack
 *  - picking a service opens State, picking a state jumps to the name
 *  - the button reads "Show all" until something is filled in, then "Find it"
 * Props are the same as the original bar.
 */
export default function DiscoverBar({
  id,
  onDone,
  value,
  onChange,
  autoOpen,
  onOpenChange,
}: {
  id?: string;
  onDone?: () => void;
  value?: SearchValue;
  onChange?: (v: SearchValue) => void;
  autoOpen?: Field;
  onOpenChange?: (active: boolean) => void;
}) {
  const router = useRouter();
  const uid = useId(); // stable between server and browser
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const els = useRef<Record<Field, HTMLElement | null>>({ service: null, city: null, q: null });
  const viaKeyboard = useRef(false);

  const [inner, setInner] = useState<SearchValue>(emptySearch);
  const v = value ?? inner;
  const setV = (p: Partial<SearchValue>) => {
    const n = { ...v, ...p };
    setInner(n);
    onChange?.(n);
  };

  const [open, setOpen] = useState<null | "service" | "city">(
    autoOpen === "service" || autoOpen === "city" ? autoOpen : null,
  );
  const [qFocused, setQFocused] = useState(false);
  const active: Field | null = open ?? (qFocused ? "q" : null);
  const expanded = active !== null;
  const hasAny = !!(v.service || v.city || v.q.trim());

  /* where the dropdown sits: under whichever chip is active */
  const [pos, setPos] = useState({ service: 0, city: 0, fw: 768 });
  const measure = () => {
    const f = form.current;
    if (!f) return;
    const next = {
      service: els.current.service?.offsetLeft ?? 0,
      city: els.current.city?.offsetLeft ?? 0,
      fw: f.clientWidth,
    };
    setPos((p) => (p.service === next.service && p.city === next.city && p.fw === next.fw ? p : next));
  };
  useEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    [form.current, els.current.service, els.current.city, els.current.q].forEach((e) => e && ro.observe(e));
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (autoOpen === "q") input.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const report = useRef(onOpenChange);
  report.current = onOpenChange;
  useEffect(() => {
    report.current?.(expanded);
    return () => report.current?.(false);
  }, [expanded]);

  // click / tap outside closes the dropdown (pointer events, so it works on every browser)
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (!form.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);

  const go = (e?: FormEvent) => {
    e?.preventDefault();
    const p = new URLSearchParams();
    if (v.q.trim()) p.set("q", v.q.trim());
    if (v.city) p.set("city", v.city);
    const qs = p.toString();
    const base = v.service ? kindMeta[v.service].href : "/app";
    setOpen(null);
    router.push(`${base}${qs ? `?${qs}` : ""}#explore`);
    onDone?.();
  };

  /* ---- the one dropdown ---- */
  const pres = usePresence(open !== null, 200);
  const lastOpen = useRef<"service" | "city">("service");
  if (open) lastOpen.current = open;
  const which = open ?? lastOpen.current;
  const pw = Math.min(which === "service" ? 352 : 416, pos.fw);
  const px = Math.max(0, Math.min(pos[which], pos.fw - pw));

  const word = `${fieldText} shrink-0 font-medium text-white`;

  const chip = (
    name: "service" | "city",
    label: string,
    text: string,
    isSet: boolean,
    width: string,
    dot?: string,
  ) => {
    const on = open === name;
    return (
      <button
        ref={(el) => {
          triggers.current[name] = el;
          els.current[name] = el;
        }}
        id={`${uid}-${name}-btn`}
        type="button"
        aria-label={`${label}: ${text}`}
        aria-haspopup="listbox"
        aria-expanded={on}
        aria-controls={`${uid}-${name}-list`}
        onClick={() => setOpen(on ? null : name)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            viaKeyboard.current = true;
            setOpen(name);
          }
        }}
        className={`${chipBase} ${width} shrink-0 text-left ${fieldText} ${on ? chipOn : chipOff} ${
          isSet ? "font-medium text-[#0D121B]" : "font-medium text-[#0D121B]/50"
        }`}
      >
        {dot ? <span aria-hidden="true" className={`jacs-pop size-2.5 shrink-0 rounded-full ${dot}`} /> : null}
        <span key={text} className="jacs-pop min-w-0 flex-1 truncate">
          {text}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-4 shrink-0 text-[#0D121B]/40 transition-transform duration-200 ${on ? "rotate-180 text-[#0A6CF0]" : ""}`}
        />
      </button>
    );
  };

  return (
    <div className="w-full">
      <form
        id={id}
        ref={form}
        onSubmit={go}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.stopPropagation();
            const was = open;
            setOpen(null);
            triggers.current[was]?.focus();
          } else if (e.key === "Tab" && open) {
            // tabbing out of the bar closes the dropdown (a blur handler would break Safari clicks)
            setTimeout(() => {
              if (!form.current?.contains(document.activeElement)) setOpen(null);
            }, 0);
          }
        }}
        className={`relative flex w-full flex-wrap items-center gap-x-2.5 gap-y-2 rounded-[20px] p-2 pl-4 xl:pl-5 ${barSkin}`}
      >
        <span className={word}>I need</span>
        {chip(
          "service",
          "Service",
          serviceText(v),
          !!v.service,
          "min-w-[10rem] max-w-[16rem]",
          v.service ? dotFor(v.service) : undefined,
        )}
        <span className={word}>in</span>
        {chip("city", "State", stateText(v), !!v.city, "min-w-[8.5rem] max-w-[13rem]")}
        <span className={word}>called</span>

        <label
          ref={(el) => {
            els.current.q = el;
          }}
          className={`${chipBase} min-w-[9rem] flex-1 cursor-text ${qFocused ? chipOn : chipOff}`}
        >
          <Search aria-hidden="true" className={`size-4 shrink-0 transition-colors ${qFocused ? "text-[#0A6CF0]" : "text-[#0D121B]/40"}`} />
          <span className="sr-only">Name or partner</span>
          <input
            ref={input}
            value={v.q}
            onChange={(e) => setV({ q: e.target.value })}
            onFocus={() => {
              setQFocused(true);
              setOpen(null);
            }}
            onBlur={() => setQFocused(false)}
            placeholder="Name or partner"
            autoComplete="off"
            className={`min-w-0 flex-1 bg-transparent font-medium text-[#0D121B] outline-none placeholder:font-medium placeholder:text-[#0D121B]/50 ${fieldText}`}
          />
          {v.q ? (
            <button
              type="button"
              aria-label="Clear search"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                setV({ q: "" });
                input.current?.focus();
              }}
              className="grid size-5 shrink-0 place-items-center rounded-md bg-[#0D121B]/10 text-[#0D121B]/70 outline-none transition-colors hover:bg-[#0D121B]/20 focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
            >
              <X className="size-3" strokeWidth={2.6} aria-hidden="true" />
            </button>
          ) : null}
        </label>

        <button
          type="submit"
          className={
            "group/go inline-flex h-10 shrink-0 items-center gap-2 rounded-[14px] px-4 text-[15px] font-medium outline-none transition-[transform,background-color] duration-200 active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 " +
            "bg-[#C8F54A] text-[#0D121B] bg-[image:linear-gradient(rgba(255,255,255,0.28),rgba(255,255,255,0)_60%,rgba(0,0,0,0.04))] " +
            "shadow-[0_1px_3px_rgba(13,18,27,0.25),inset_0_1px_0_rgba(255,255,255,0.55),inset_0_0_0_1px_rgba(13,18,27,0.12)] " +
            "hover:bg-[#D6FA6E] focus-visible:outline-[#0D121B]"
          }
        >
          <span key={hasAny ? "go" : "all"} className="jacs-pop">
            {hasAny ? "Find it" : "Show all"}
          </span>
          <ArrowRight
            className="size-4 transition-transform duration-300 group-hover/go:translate-x-0.5"
            strokeWidth={2.4}
            aria-hidden="true"
          />
        </button>

        {/* the one dropdown: glides under the active chip, content cross-fades. thin shadow like the buttons */}
        {pres.mounted ? (
          <div
            className={`absolute left-[var(--pl)] top-full z-50 mt-2 w-[var(--pw)] rounded-[20px] bg-white p-3 shadow-[0_1px_3px_rgba(13,18,27,0.2),0_0_0_1px_rgba(13,18,27,0.08)] transition-[opacity,transform,left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              pres.shown ? "translate-y-0 opacity-100" : "-translate-y-1 opacity-0"
            }`}
            style={{ "--pl": `${px}px`, "--pw": `${pw}px` } as CSSProperties}
          >
            <div key={which} className="jacs-panel-in">
              {which === "service" ? (
                <ServicePanel
                  id={`${uid}-service-list`}
                  labelledBy={`${uid}-service-btn`}
                  current={v.service}
                  focusRef={viaKeyboard}
                  onPick={(val) => {
                    setV({ service: val as "" | Kind });
                    setOpen("city"); // next blank: the dropdown glides over
                  }}
                />
              ) : (
                <StatePanel
                  id={`${uid}-city-list`}
                  labelledBy={`${uid}-city-btn`}
                  current={v.city}
                  focusRef={viaKeyboard}
                  onPick={(val) => {
                    setV({ city: val });
                    setOpen(null);
                    input.current?.focus();
                  }}
                />
              )}
            </div>
          </div>
        ) : null}
      </form>

      <style>{`
        @keyframes jacs-panel-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        .jacs-panel-in { animation: jacs-panel-in 0.2s ease both; }
        @keyframes jacs-pop { 0% { opacity: 0; transform: translateY(6px) scale(0.94); } 100% { opacity: 1; transform: none; } }
        .jacs-pop { animation: jacs-pop 0.32s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) { .jacs-panel-in, .jacs-pop { animation: none; } }
      `}</style>
    </div>
  );
}