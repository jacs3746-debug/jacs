"use client";

import { useState, type ReactNode } from "react";
import { ArrowUpRight, CarFront, Clock, FileWarning, Inbox, KeyRound, ShieldHalf, Warehouse, Wallet as WalletIcon } from "lucide-react";
import { Button } from "@/app/components/button"; // <- same path as the rest of the app
import { naira, partner } from "./partner-data";

/* ------------------------------------------------------------------ */
/* demo numbers                                                         */
/* ------------------------------------------------------------------ */

type Range = "today" | "week" | "month" | "all";
const ranges: { key: Range; label: string; vs: string }[] = [
  { key: "today", label: "Today", vs: "yesterday" },
  { key: "week", label: "This week", vs: "last week" },
  { key: "month", label: "This month", vs: "last month" },
  { key: "all", label: "All time", vs: "" },
];

const money: Record<Range, { value: number; earned: number; valueDelta: number; earnedDelta: number; active: number }> = {
  today: { value: 280_000, earned: 252_000, valueDelta: 40_000, earnedDelta: 36_000, active: 3 },
  week: { value: 1_120_000, earned: 1_008_000, valueDelta: 185_000, earnedDelta: -22_000, active: 9 },
  month: { value: 3_450_000, earned: 3_105_000, valueDelta: 520_000, earnedDelta: 468_000, active: 9 },
  all: { value: 8_040_000, earned: 7_236_000, valueDelta: 0, earnedDelta: 0, active: 9 },
};

const wallet = { available: 420_000, held: 1_180_000 };

const mix = [
  { label: "Bouncers", amount: 1_420_000, bar: "bg-[#0D121B]" },
  { label: "Cars", amount: 1_310_000, bar: "bg-[#0A6CF0]" },
  { label: "Apartments", amount: 375_000, bar: "bg-[#C8F54A]" },
];

const bookings = [
  { ref: "JX-2841", what: "G-Wagon + 2 bouncers", where: "Abuja", dates: "Dec 18–20", status: "Waiting for you", earn: 612_000, money: "Held until service confirmed" },
  { ref: "JX-2838", what: "Wuse II 2-bed apartment", where: "Abuja", dates: "Dec 16–19", status: "Guest arriving", earn: 185_000, money: "Held until service confirmed" },
  { ref: "JX-2832", what: "4 event bouncers", where: "Lagos", dates: "Dec 14, 6pm–2am", status: "Completed", earn: 240_000, money: "Ready to withdraw" },
  { ref: "JX-2829", what: "Toyota Prado, with driver", where: "Abuja", dates: "Dec 12–13", status: "Completed", earn: 130_000, money: "In your wallet" },
  { ref: "JX-2821", what: "Maitama 3-bed apartment", where: "Abuja", dates: "Dec 8–10", status: "Cancelled", earn: 0, money: "Refunded to guest" },
];

const statusStyle: Record<string, string> = {
  "Waiting for you": "bg-[#C8F54A] text-[#0D121B]",
  "Guest arriving": "bg-[#0A6CF0]/12 text-[#0A6CF0]",
  Completed: "bg-[#0D121B]/8 text-[#0D121B]/70",
  Cancelled: "bg-[#D92D20]/10 text-[#D92D20]",
};

/* ------------------------------------------------------------------ */
/* small building blocks                                                */
/* ------------------------------------------------------------------ */

const card = "rounded-3xl bg-white p-5";
const label = "text-[13px] font-medium text-[#0D121B]/60";
const big = "mt-2 text-[28px] font-bold leading-none tracking-[-0.04em] sm:text-[32px]";

function Delta({ n, vs }: { n: number; vs: string }) {
  if (!n || !vs) return null;
  const up = n > 0;
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${up ? "bg-[#C8F54A]/70 text-[#0D121B]" : "bg-[#D92D20]/10 text-[#D92D20]"}`}>
      {up ? "+" : "−"}
      {naira(Math.abs(n))} vs {vs}
    </span>
  );
}

const pillBase =
  "inline-flex h-10 shrink-0 select-none items-center rounded-full px-4 text-[15px] font-medium antialiased outline-none transition-[background-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A6CF0] active:scale-[0.97]";
const pillOff =
  "bg-white text-[#0D121B]/75 bg-[image:linear-gradient(rgba(13,18,27,0.03),rgba(13,18,27,0)_45%,rgba(255,255,255,0.6))] shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_0_0_1px_rgba(13,18,27,0.1)] hover:text-[#0D121B]";
const pillOn =
  "bg-[#0A6CF0] text-white bg-[image:linear-gradient(rgba(255,255,255,0.22),rgba(255,255,255,0)_60%,rgba(0,0,0,0.06))] shadow-[0_1px_3px_rgba(6,40,110,0.35),inset_0_1px_0_rgba(255,255,255,0.4),inset_0_0_0_1px_rgba(6,40,110,0.28)]";

function Tabs<T extends string>({ value, onChange, items, name }: { value: T; onChange: (v: T) => void; items: { key: T; label: string }[]; name: string }) {
  return (
    <div role="tablist" aria-label={name} className="flex gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {items.map((i) => (
        <button key={i.key} role="tab" aria-selected={value === i.key} onClick={() => onChange(i.key)} className={`${pillBase} ${value === i.key ? pillOn : pillOff}`}>
          {i.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* revenue chart: toggle metric and range, hover for the exact day      */
/* ------------------------------------------------------------------ */

type Metric = "earn" | "book";
type Span = 7 | 30 | 90;

const END = new Date(2026, 11, 15);
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dayLabel = (back: number) => {
  const d = new Date(END.getTime() - back * 864e5);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
};

function makeSeries(n: number, metric: Metric, seed: number) {
  return Array.from({ length: n }, (_, i) => {
    const wave = Math.sin(i * 0.9 + seed) * 0.28 + Math.sin(i * 0.31 + seed * 1.7) * 0.22;
    const v = (metric === "earn" ? 118_000 : 3.4) * (1 + (i / n) * 0.35) * (1 + wave);
    return metric === "earn" ? Math.round(v / 1000) * 1000 : Math.max(0, Math.round(v));
  });
}

const short = (n: number) => (n >= 1e6 ? `₦${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M` : n >= 1e3 ? `₦${Math.round(n / 1e3)}k` : String(n));

function smooth(pts: [number, number][]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += `C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}

function Chart() {
  const [metric, setMetric] = useState<Metric>("earn");
  const [span, setSpan] = useState<Span>(30);
  const [hover, setHover] = useState<number | null>(null);

  const W = 640, H = 240, L = 46, R = 10, T = 14, B = 28;
  const now = makeSeries(span, metric, 1);
  const before = makeSeries(span, metric, 3).map((v) => Math.round(v * 0.84));
  const total = now.reduce((a, b) => a + b, 0);
  const prevTotal = before.reduce((a, b) => a + b, 0);
  const pct = prevTotal ? Math.round(((total - prevTotal) / prevTotal) * 100) : 0;

  const top = Math.max(...now, ...before) * 1.12;
  const x = (i: number) => L + (i / (span - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - v / top) * (H - T - B);
  const pts = now.map((v, i) => [x(i), y(v)] as [number, number]);
  const line = smooth(pts);
  const area = `${line}L${x(span - 1)},${H - B}L${x(0)},${H - B}Z`;
  const prevLine = smooth(before.map((v, i) => [x(i), y(v)] as [number, number]));
  const ticks = [0, 1, 2, 3].map((t) => (top / 3) * t);
  const labelIdx = [0, 1, 2, 3, 4].map((k) => Math.round((k / 4) * (span - 1)));
  const fmt = (v: number) => (metric === "earn" ? naira(v) : `${v} booking${v === 1 ? "" : "s"}`);

  return (
    <section className={`${card} lg:col-span-2`} aria-label="Earnings and bookings over time">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={label}>{metric === "earn" ? "Your earnings" : "Bookings"}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-2.5">
            <span key={`${metric}${span}`} className="jp-pop text-[30px] font-bold leading-none tracking-[-0.04em]">
              {metric === "earn" ? naira(total) : total}
            </span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${pct >= 0 ? "bg-[#C8F54A]/70" : "bg-[#D92D20]/10 text-[#D92D20]"}`}>
              {pct >= 0 ? "+" : ""}
              {pct}% vs the {span} days before
            </span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tabs<Metric> name="What to show" value={metric} onChange={setMetric} items={[{ key: "earn", label: "Earnings" }, { key: "book", label: "Bookings" }]} />
          <Tabs<string> name="How far back" value={String(span)} onChange={(v) => setSpan(Number(v) as Span)} items={[{ key: "7", label: "7 days" }, { key: "30", label: "30 days" }, { key: "90", label: "90 days" }]} />
        </div>
      </div>

      <div className="relative mt-4">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full touch-none select-none"
          role="img"
          aria-label={`${metric === "earn" ? "Earnings" : "Bookings"} for the last ${span} days`}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const px = ((e.clientX - r.left) / r.width) * W;
            setHover(Math.min(span - 1, Math.max(0, Math.round(((px - L) / (W - L - R)) * (span - 1)))));
          }}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id="jp-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0A6CF0" stopOpacity="0.22" />
              <stop offset="1" stopColor="#0A6CF0" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#0D121B" strokeOpacity="0.07" />
              <text x={L - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#0D121B" fillOpacity="0.45">
                {metric === "earn" ? short(Math.round(t)) : Math.round(t)}
              </text>
            </g>
          ))}
          {labelIdx.map((i) => (
            <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === span - 1 ? "end" : "middle"} fontSize="11" fill="#0D121B" fillOpacity="0.45">
              {dayLabel(span - 1 - i)}
            </text>
          ))}
          <g key={`${metric}-${span}`}>
            <path d={area} fill="url(#jp-area)" className="jp-fade" />
            <path d={prevLine} fill="none" stroke="#0D121B" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="4 4" className="jp-fade" />
            <path d={line} fill="none" stroke="#0A6CF0" strokeWidth="2.5" strokeLinecap="round" pathLength={1} className="jp-draw" />
          </g>
          {hover !== null ? (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#0D121B" strokeOpacity="0.18" />
              <circle cx={x(hover)} cy={y(now[hover])} r="5" fill="#fff" stroke="#0A6CF0" strokeWidth="2.5" />
            </g>
          ) : null}
        </svg>

        {hover !== null ? (
          <div
            className="pointer-events-none absolute top-0 z-10 w-40 rounded-2xl bg-[#0D121B] p-3 text-white shadow-[0_10px_28px_-8px_rgba(13,18,27,0.5)]"
            style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > span * 0.6 ? "-105%" : "5%"})` }}
          >
            <p className="text-xs font-semibold text-white/60">{dayLabel(span - 1 - hover)}</p>
            <p className="mt-1 text-[15px] font-bold">{fmt(now[hover])}</p>
            <p className="mt-0.5 text-xs text-white/55">Before: {fmt(before[hover])}</p>
          </div>
        ) : null}

        <p className="mt-1 flex items-center gap-4 text-xs text-[#0D121B]/55">
          <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded bg-[#0A6CF0]" />This period</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-4 rounded border-t-2 border-dashed border-[#0D121B]/30" />The period before</span>
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* the page                                                             */
/* ------------------------------------------------------------------ */

function Row({ icon, chip, title, sub, children }: { icon: ReactNode; chip: string; title: string; sub: ReactNode; children: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-nowrap">
      <span className={`grid size-10 shrink-0 place-items-center rounded-full ${chip}`}>{icon}</span>
      <div className="min-w-0 flex-1 basis-48">
        <p className="truncate text-[15px] font-semibold">{title}</p>
        <p className="mt-0.5 text-[13px] text-[#0D121B]/60">{sub}</p>
      </div>
      <div className="flex shrink-0 gap-2">{children}</div>
    </li>
  );
}

export default function Overview() {
  const [range, setRange] = useState<Range>("month");
  const m = money[range];
  const vs = ranges.find((r) => r.key === range)!.vs;
  const mixTotal = mix.reduce((a, b) => a + b.amount, 0);

  return (
    <div className="space-y-5">
      {/* header + time range */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-[-0.05em] sm:text-4xl">
            Overview<span className="text-[#0A6CF0]">.</span>
          </h1>
          <p className="mt-1 text-[15px] text-[#0D121B]/60">How {partner.short} is doing on JACS.</p>
        </div>
        <Tabs<Range> name="Time range" value={range} onChange={setRange} items={ranges} />
      </div>

      {/* what needs you right now */}
      <p className="flex flex-wrap gap-2 text-sm font-medium">
        <span className="rounded-full bg-[#C8F54A] px-3 py-1.5">2 requests waiting for you</span>
        <span className="rounded-full bg-white px-3 py-1.5">{naira(wallet.available)} ready to withdraw</span>
      </p>

      {/* the four numbers a partner checks first */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <section className={card}>
          <p className={label}>Your services</p>
          <p className={big}>14 <span className="text-base font-semibold tracking-normal text-[#0D121B]/50">live</span></p>
          <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-[#0D121B]/65">
            <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#0D121B]" />6 bouncer teams</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#0A6CF0]" />5 cars</span>
            <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full bg-[#C8F54A] ring-1 ring-[#0D121B]/20" />3 apartments</span>
          </p>
          <p className="mt-2 text-xs text-[#0D121B]/50">2 paused · 1 being reviewed</p>
        </section>

        <section className={card}>
          <p className={label}>Total bookings value</p>
          <p key={range} className={`${big} jp-pop`}>{naira(m.value)}</p>
          <p className="mt-3"><Delta n={m.valueDelta} vs={vs} /></p>
          <p className="mt-2 text-xs text-[#0D121B]/50">What customers paid, before JACS&apos;s fee</p>
        </section>

        <section className={card}>
          <p className={label}>Your earnings</p>
          <p key={range} className={`${big} jp-pop`}>{naira(m.earned)}</p>
          <p className="mt-3"><Delta n={m.earnedDelta} vs={vs} /></p>
          <p className="mt-2 text-xs text-[#0D121B]/50">After JACS&apos;s fee. Money still held is not counted.</p>
        </section>

        <section className={card}>
          <p className={label}>Bookings right now</p>
          <p className={big}>{m.active} <span className="text-base font-semibold tracking-normal text-[#0D121B]/50">active or coming up</span></p>
          <p className="mt-3"><span className="rounded-full bg-[#C8F54A] px-2 py-0.5 text-xs font-semibold">2 waiting for you to accept</span></p>
        </section>
      </div>

      {/* chart + wallet */}
      <div className="grid gap-3 lg:grid-cols-3">
        <Chart />

        <section className="flex flex-col rounded-3xl bg-[#0D121B] p-5 text-white" aria-label="Wallet">
          <p className="flex items-center gap-2 text-[13px] font-medium text-white/60"><WalletIcon className="size-4" aria-hidden="true" />Your wallet</p>
          <p className="mt-3 text-xs text-white/55">Ready to withdraw</p>
          <p className="mt-1 text-[32px] font-bold leading-none tracking-[-0.04em]">{naira(wallet.available)}</p>

          <div className="mt-5 rounded-2xl bg-white/8 p-3.5">
            <p className="text-xs text-white/55">Held until service is confirmed</p>
            <p className="mt-1 text-lg font-semibold">{naira(wallet.held)}</p>
            <p className="mt-1.5 text-xs leading-snug text-white/50">Customers have paid. It moves to &ldquo;ready to withdraw&rdquo; once check-in or handover is confirmed.</p>
          </div>

          <div className="mt-auto flex gap-2 pt-5">
            <Button href="/partner/wallet" size="lg" className="flex-1">Withdraw</Button>
            <Button href="/partner/wallet" variant="glass" size="lg" aria-label="Open wallet" className="!w-12 !gap-0 !px-0" leftIcon={<ArrowUpRight aria-hidden="true" />}>
              <span className="sr-only">Open wallet</span>
            </Button>
          </div>
        </section>
      </div>

      {/* needs attention + earnings by service */}
      <div className="grid gap-3 lg:grid-cols-3">
        <section className={`${card} lg:col-span-2`} aria-label="Needs your attention">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-[-0.02em]">Needs your attention</h2>
            <span className="rounded-full bg-[#C8F54A] px-2.5 py-0.5 text-xs font-bold">3</span>
          </div>
          <ul className="divide-y divide-[#0D121B]/8">
            <Row icon={<Inbox className="size-5" aria-hidden="true" />} chip="bg-[#0A6CF0] text-white" title="New request: G-Wagon + 2 bouncers" sub={<>Dec 18–20 · Abuja · <span className="inline-flex items-center gap-1 font-semibold text-[#0D121B]"><Clock className="size-3.5" aria-hidden="true" />Answer in 1h 12m</span></>}>
              <Button size="sm">Accept</Button>
              <Button size="sm" variant="outline">Decline</Button>
            </Row>
            <Row icon={<KeyRound className="size-5" aria-hidden="true" />} chip="bg-[#C8F54A] text-[#0D121B]" title="Confirm guest check-in" sub="Wuse II 2-bed · arriving today. Confirming releases the money to your wallet.">
              <Button size="sm" variant="outline">Confirm</Button>
            </Row>
            <Row icon={<FileWarning className="size-5" aria-hidden="true" />} chip="bg-[#0D121B] text-white" title="Toyota Prado needs insurance proof" sub="It stays hidden from customers until you add it.">
              <Button size="sm" variant="outline">Fix it</Button>
            </Row>
          </ul>
        </section>

        <section className={card} aria-label="Earnings by service">
          <h2 className="text-lg font-semibold tracking-[-0.02em]">Where your money comes from</h2>
          <p className="mt-1 text-[13px] text-[#0D121B]/55">Your earnings this month, by service</p>
          <ul className="mt-5 space-y-4">
            {mix.map(({ label: l, amount, bar }) => (
              <li key={l}>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    {l === "Bouncers" ? <ShieldHalf className="size-4" aria-hidden="true" /> : l === "Cars" ? <CarFront className="size-4" aria-hidden="true" /> : <Warehouse className="size-4" aria-hidden="true" />}
                    {l}
                  </span>
                  <span className="font-semibold">{naira(amount)}</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#F1F6FD]">
                  <div className={`h-full rounded-full ${bar} ${l === "Apartments" ? "ring-1 ring-inset ring-[#0D121B]/15" : ""}`} style={{ width: `${(amount / mixTotal) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* latest bookings */}
      <section className={card} aria-label="Recent bookings">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-[-0.02em]">Latest bookings</h2>
          <Button href="/partner/bookings" size="sm" variant="outline" rightIcon={<ArrowUpRight aria-hidden="true" />}>View all</Button>
        </div>
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="text-xs font-semibold uppercase tracking-[0.04em] text-[#0D121B]/45">
                <th className="pb-2 pr-3 font-semibold">Booking</th>
                <th className="pb-2 pr-3 font-semibold">Dates</th>
                <th className="pb-2 pr-3 font-semibold">Status</th>
                <th className="pb-2 pr-3 text-right font-semibold">Your earnings</th>
                <th className="pb-2 font-semibold">Money</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0D121B]/8">
              {bookings.map((b) => (
                <tr key={b.ref}>
                  <td className="py-3.5 pr-3">
                    <p className="font-semibold">{b.what}</p>
                    <p className="mt-0.5 text-xs text-[#0D121B]/50">{b.ref} · {b.where}</p>
                  </td>
                  <td className="whitespace-nowrap py-3.5 pr-3 text-[#0D121B]/75">{b.dates}</td>
                  <td className="py-3.5 pr-3"><span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[b.status]}`}>{b.status}</span></td>
                  <td className="whitespace-nowrap py-3.5 pr-3 text-right font-semibold">{b.earn ? naira(b.earn) : "—"}</td>
                  <td className="py-3.5 text-[#0D121B]/70">{b.money}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <style>{`
        @keyframes jp-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        .jp-draw { stroke-dasharray: 1; animation: jp-draw 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @keyframes jp-fade { from { opacity: 0; } to { opacity: 1; } }
        .jp-fade { animation: jp-fade 0.7s ease both; }
        @keyframes jp-pop { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .jp-pop { display: inline-block; animation: jp-pop 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @media (prefers-reduced-motion: reduce) { .jp-draw, .jp-fade, .jp-pop { animation: none; stroke-dasharray: none; } }
      `}</style>
    </div>
  );
}
