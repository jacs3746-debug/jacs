"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BadgeCheck } from "lucide-react";
import { Button } from "./button";
import HeroScrollFx from "./heroScrollFx";
import MapCard from "./map-card";
import "maplibre-gl/dist/maplibre-gl.css";

// free vector map, no API key. Install: npm i maplibre-gl@5
const STYLE = "https://tiles.openfreemap.org/styles/positron";

// repaint the base style: soft sage parks, pale blue water, white roads
function paint(map: any) {
  for (const layer of map.getStyle().layers) {
    const src = layer["source-layer"] ?? "";
    const set = (key: string, value: string | number) => map.setPaintProperty(layer.id, key, value);
    if (layer.type === "background") set("background-color", "#EEF1F2");
    else if (layer.type === "fill" && src === "water") set("fill-color", "#B9DCF7");
    else if (layer.type === "fill" && (src === "park" || /wood|park|grass/.test(layer.id))) {
      set("fill-color", "#D3E8D2");
      set("fill-opacity", 1);
    } else if (layer.type === "fill" && src === "building") set("fill-color", "#E3E7EA");
    else if (layer.type === "line" && src === "transportation" && !/rail|path/.test(layer.id))
      set("line-color", /casing/.test(layer.id) ? "#DDE2E6" : "#FFFFFF");
  }
}

type Cat = "security" | "apartment" | "car";

const kinds = {
  duplex: { cat: "apartment" as Cat, img: "/apartment/a1.jpg", title: "3-Bedroom Duplex", rating: 4.8, price: "₦6.5m / year" },
  flat: { cat: "apartment" as Cat, img: "/apartment/a2.jpg", title: "2-Bedroom Apartment", rating: 4.6, price: "₦3.2m / year" },
  bouncer: { cat: "security" as Cat, img: "/security/s2.jpg", title: "Trained Bouncers", rating: 4.9, price: "₦40k / event" },
  guard: { cat: "security" as Cat, img: "/security/s3.jpg", title: "Close Protection", rating: 4.9, price: "₦60k / day" },
  sedan: { cat: "car" as Cat, img: "/cars/c1.jpg", title: "Black Sedan with Driver", rating: 4.7, price: "₦65k / day" },
  suv: { cat: "car" as Cat, img: "/cars/c10.jpg", title: "SUV Rental", rating: 4.8, price: "₦90k / day" },
};

// SAMPLE listings outside your original six: replace with real ones.
const raw: [keyof typeof kinds, string, string, number, number][] = [
  ["duplex", "Abuja", "Maitama", 9.087, 7.493],
  ["bouncer", "Abuja", "Wuse 2", 9.0765, 7.4698],
  ["sedan", "Abuja", "Garki", 9.03, 7.488],
  ["flat", "Abuja", "Jabi", 9.07, 7.417],
  ["suv", "Abuja", "Gwarinpa", 9.11, 7.403],
  ["guard", "Abuja", "Asokoro", 9.039, 7.529],
  ["bouncer", "Lagos", "Victoria Island", 6.428, 3.421],
  ["duplex", "Lagos", "Lekki", 6.447, 3.472],
  ["suv", "Lagos", "Ikeja", 6.601, 3.351],
  ["sedan", "Port Harcourt", "GRA", 4.824, 7.003],
  ["guard", "Port Harcourt", "Trans Amadi", 4.813, 7.039],
  ["flat", "Kano", "Nassarawa", 12.0, 8.546],
  ["bouncer", "Kano", "Bompai", 12.016, 8.558],
  ["suv", "Enugu", "Independence Layout", 6.44, 7.52],
  ["duplex", "Enugu", "GRA", 6.458, 7.503],
  ["guard", "Ibadan", "Bodija", 7.433, 3.908],
  ["flat", "Ibadan", "Jericho", 7.402, 3.868],
];
const pins = raw.map(([k, city, area, lat, lng], i) => ({ ...kinds[k], id: `p${i}`, city, area, lat, lng, href: "#get-started" }));
const cities = ["All Nigeria", "Abuja", "Lagos", "Port Harcourt", "Kano", "Enugu", "Ibadan"];

const filters: { id: "all" | Cat; label: string }[] = [
  { id: "all", label: "All" },
  { id: "security", label: "Security" },
  { id: "apartment", label: "Apartments" },
  { id: "car", label: "Cars" },
];

// PLACEHOLDER numbers: put your real figures here.
const stats = [
  { value: "26", label: "States covered" },
  { value: "500+", label: "Verified listings" },
  { value: "40+", label: "Partner agencies" },
];

function ArrowRight() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Hero() {
  const [filter, setFilter] = useState<"all" | Cat>("all");
  const [city, setCity] = useState("Abuja");
  const [openId, setOpenId] = useState<string | null>("p0");
  const [ready, setReady] = useState(false);

  const mapEl = useRef<HTMLDivElement>(null);
  const api = useRef<any>(null);

  // on "All Nigeria" show one pin per city so they don't pile up
  const visible = useMemo(() => {
    const list = pins.filter((p) => (filter === "all" || p.cat === filter) && (city === "All Nigeria" || p.city === city));
    return city === "All Nigeria" ? list.filter((p, i) => list.findIndex((x) => x.city === p.city) === i) : list;
  }, [filter, city]);
  const open = visible.find((p) => p.id === openId) ?? null;

  // build the map once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const gl = (await import("maplibre-gl")).default;
      if (cancelled || !mapEl.current || api.current) return;
      const touch = window.matchMedia("(pointer: coarse)").matches;
      const map = new gl.Map({
        container: mapEl.current,
        style: STYLE,
        center: [7.47, 9.068],
        zoom: 11,
        pitch: 35,
        scrollZoom: false, // so the page can still scroll
        dragPan: !touch,
        dragRotate: false,
        touchZoomRotate: false,
        attributionControl: false,
      });
      map.addControl(new gl.AttributionControl({ compact: false }), "bottom-right");
      map.on("style.load", () => paint(map));
      map.on("click", () => setOpenId(null));
      api.current = { gl, map, markers: {} };
      setReady(true);
    })();
    return () => {
      cancelled = true;
      api.current?.map.remove();
      api.current = null;
      setReady(false);
    };
  }, []);

  // draw the pins and fly to them
  useEffect(() => {
    if (!ready) return;
    const { gl, map, markers } = api.current;
    Object.values(markers).forEach((m: any) => m.remove());
    api.current.markers = {};
    if (!visible.length) return;

    const bounds = new gl.LngLatBounds();
    visible.forEach((p, i) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "jacs-pin";
      el.setAttribute("aria-label", `${p.title}, ${p.area}`);
      el.innerHTML = `<span class="jacs-pin-in" style="animation-delay:${i * 0.07}s"><span class="jacs-pin-photo"><img src="${p.img}" alt="" draggable="false" /></span></span>`;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        setOpenId(p.id);
      });
      api.current.markers[p.id] = new gl.Marker({ element: el, anchor: "bottom" }).setLngLat([p.lng, p.lat]).addTo(map);
      bounds.extend([p.lng, p.lat]);
    });

    // padding scales with the map, so it works at every screen size
    const { clientWidth: w, clientHeight: h } = map.getContainer();
    const phone = window.innerWidth < 768;
    map.fitBounds(bounds, {
      padding: { top: h * 0.3, bottom: h * 0.18, left: phone ? 45 : w * 0.32, right: phone ? w * 0.3 : w * 0.34 },
      maxZoom: 13,
      pitch: 35,
      duration: 900,
    });
  }, [visible, ready]);

  // mark the open pin
  useEffect(() => {
    if (!ready) return;
    Object.entries(api.current.markers).forEach(([id, m]: [string, any]) => m.getElement().classList.toggle("is-active", id === openId));
  }, [openId, visible, ready]);

  return (
    <section
      id="hero"
      className="relative isolate flex min-h-screen w-full flex-col overflow-hidden bg-gradient-to-b from-[#0A6CF0] via-[#1E8BFF] to-[#6DB9FF] text-white md:max-h-[900px] md:flex-row md:items-stretch"
    >
      <HeroScrollFx />

      <div className="relative order-2 h-[470px] w-full md:absolute md:inset-y-0 md:right-0 md:order-none md:h-auto md:w-[64%]">
        <div ref={mapEl} className="jacs-mask absolute inset-0 z-0" />

        {/* location chips */}
        <div className="jacs-chips absolute left-4 right-4 top-12 z-[1000] flex gap-2 overflow-x-auto py-1 md:left-[28%] md:right-8 md:top-24">
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={city === c}
              onClick={() => {
                setCity(c);
                setOpenId(null);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium shadow-md transition-colors ${city === c ? "bg-[#0D121B] text-white" : "bg-white text-[#0D121B]"}`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* the opened card */}
        {open && (
          <div className="absolute bottom-7 right-4 z-[1000] w-[150px] md:bottom-auto md:right-8 md:top-[21%] md:w-[190px]">
            <div key={open.id} className="hero-card">
              <MapCard item={open} onClose={() => setOpenId(null)} />
            </div>
          </div>
        )}
      </div>

      {/* the category filter, bottom right of the map */}
      <div className="absolute bottom-8 right-8 z-[1000] hidden items-center gap-1 rounded-full bg-[#0D121B]/70 p-1 backdrop-blur-xl md:flex">
        {filters.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => {
              setFilter(f.id);
              setOpenId(null);
            }}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${filter === f.id ? "bg-white/20 text-white" : "text-white/65 hover:text-white"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* text at the top, stats pinned to the bottom */}
      <div data-hero-content className="pointer-events-none relative z-10 order-1 mx-auto flex w-full max-w-7xl flex-col px-5 pb-10 pt-32 sm:px-8 md:pb-5 md:pt-40 lg:px-12">
        <div className="pointer-events-auto flex max-w-[34rem] flex-1 flex-col md:max-w-[30rem] lg:max-w-[36rem]">
          <p className="hero-rise w-fit inline-flex items-center gap-1.5 rounded-full bg-[#0D121B]/35 px-3.5 py-1.5 text-sm font-medium backdrop-blur">
            <BadgeCheck className="size-4 text-[#C8F54A]" aria-hidden="true" />
            Verified partner agencies across Nigeria
          </p>

          <h1 className="hero-rise mt-5 text-balance text-4xl font-bold leading-[1] tracking-[-0.05em] sm:text-5xl lg:text-6xl" style={{ animationDelay: "0.08s" }}>
            One team for your next home, ride and protection.
          </h1>

          <p className="hero-rise mt-5 max-w-md text-pretty text-base leading-normal text-white/90 sm:text-lg" style={{ animationDelay: "0.16s" }}>
            Hire a trusted bouncer, find a house that fits, or pick out your next car. Tell us what you need and we handle the rest.
          </p>

          <div className="hero-rise mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row" style={{ animationDelay: "0.24s" }}>
            <Button href="#get-started" size="md" variant="primary" className="w-full sm:w-auto" rightIcon={<ArrowRight />}>
              Get started
            </Button>
            <Button href="#services" size="md" variant="glass" className="w-full sm:w-auto">
              See what we offer
            </Button>
          </div>

          <dl className="hero-rise mt-8 sm:mb-2.5 grid grid-cols-3 divide-x divide-white/20 rounded-2xl bg-[#0D121B]/70 py-4 shadow-[0_10px_24px_-12px_rgba(6,40,112,0.6)] backdrop-blur md:mt-auto" style={{ animationDelay: "0.32s" }}>
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse items-center px-2 text-center">
                <dt className="text-xs sm:text-sm text-white/80">{s.label}</dt>
                <dd className="text-2xl font-bold tracking-tight">{s.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-28 bg-gradient-to-b from-[#0A6CF0]/70 to-transparent" />

      <style>{`
        @keyframes hero-rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes hero-card-in { from { opacity: 0; transform: translateY(10px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes jacs-pop { from { opacity: 0; transform: translateY(8px) scale(0.85); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .hero-rise { animation: hero-rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .hero-card { animation: hero-card-in 0.35s cubic-bezier(0.22, 1, 0.36, 1) both; }

        /* round photo pins with a small pointer */
        .jacs-pin { background: none; border: 0; padding: 0; }
        .jacs-pin-in { display: block; position: relative; width: 56px; height: 66px; cursor: pointer; transform-origin: 50% 100%; animation: jacs-pop 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .jacs-pin-in::after { content: ""; position: absolute; left: 50%; bottom: 0; transform: translateX(-50%);
          border-left: 6px solid transparent; border-right: 6px solid transparent; border-top: 7px solid #0D121B; }
        .jacs-pin-photo { display: block; width: 56px; height: 56px; border-radius: 50%; border: 3px solid #fff; background: #DCEBFF; overflow: hidden;
          box-shadow: 0 10px 20px -6px rgba(6, 40, 112, 0.55); transform-origin: 50% 100%; transition: transform 0.25s, border-color 0.25s; }
        .jacs-pin-photo img { width: 100%; height: 100%; object-fit: cover; display: block; border-radius: 50%; }
        .jacs-pin:hover .jacs-pin-photo { transform: scale(1.08); }
        .jacs-pin.is-active .jacs-pin-photo { transform: scale(1.18); border-color: #C8F54A; }
        .jacs-pin.is-active { z-index: 1000 !important; }

        .jacs-mask { -webkit-mask-image: linear-gradient(to bottom, transparent 0%, #000 10%); mask-image: linear-gradient(to bottom, transparent 0%, #000 10%); }
        @media (min-width: 768px) {
          .jacs-mask { -webkit-mask-image: linear-gradient(to right, transparent 0%, #000 28%); mask-image: linear-gradient(to right, transparent 0%, #000 28%); }
        }
        .jacs-chips { scrollbar-width: none; }

        .jacs-mask.maplibregl-map { position: absolute; font: inherit; background: #EEF1F2; }
        .maplibregl-ctrl-attrib { font-size: 10px; color: #0D121B; }

        @media (prefers-reduced-motion: reduce) { .hero-rise, .hero-card, .jacs-pin-in { animation: none; } }
      `}</style>
    </section>
  );
}