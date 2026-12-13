"use client";

import { useMemo, useState } from "react";
import { ArrowRight, CalendarClock, CalendarDays, CalendarX, CheckCircle2, Clock, History, MapPin, XCircle, type LucideIcon } from "lucide-react";
import { Button } from "@/app/components/button"; // adjust to wherever your Button lives
import EmptyState from "../empty-state";
import { kindMeta, naira } from "../listings";
import type { Booking, BookingStatus } from "./bookings-data";
import { CalendarDayIcon } from "../booking";


/* Same look as the home header: big flat headline, grey subline, a navy card on the right (like the
   compact pill), a flat white bar of segments (like the search bar), and the same buttons everywhere:
   our Button component everywhere: primary (lime) = main action, outline = secondary, dark = confirm. */

const tabs: { key: BookingStatus; label: string; icon: LucideIcon; title: string; text: string }[] = [
  { key: "upcoming", label: "Upcoming", icon: CalendarClock, title: "No upcoming bookings", text: "When you book a bouncer, a car or an apartment, it shows up here with all the details." },
  { key: "completed", label: "Past", icon: History, title: "No past bookings yet", text: "Once a trip, ride or stay is done, you will find it here so you can book it again fast." },
  { key: "cancelled", label: "Cancelled", icon: CalendarX, title: "Nothing cancelled", text: "Bookings you cancel will be listed here. For now, everything is on track." },
];

const badge: Record<BookingStatus, { label: string; cls: string; Icon: typeof Clock }> = {
  upcoming: { label: "Confirmed", cls: "bg-[#E6EEFB] text-[#0A6CF0]", Icon: Clock },
  completed: { label: "Completed", cls: "bg-[#E8F7EC] text-[#1A7F37]", Icon: CheckCircle2 },
  cancelled: { label: "Cancelled", cls: "bg-[#F3F4F6] text-[#0D121B]/60", Icon: XCircle },
};

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-NG", { timeZone: "UTC", ...o });
const dateFmt = fmt({ day: "numeric", month: "short" });
const yearFmt = fmt({ year: "numeric" });
const monthFmt = fmt({ month: "short" });
const dayFmt = fmt({ day: "numeric" });
const d = (s: string) => new Date(`${s}T00:00:00Z`);

const range = (b: Booking) =>
  b.start === b.end
    ? `${dateFmt.format(d(b.start))}, ${yearFmt.format(d(b.start))}`
    : `${dateFmt.format(d(b.start))} to ${dateFmt.format(d(b.end))}, ${yearFmt.format(d(b.end))}`;

const focus = "outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0]";

function DateBlock({ b }: { b: Booking }) {
  return (
    <div className="grid size-14 shrink-0 place-items-center rounded-[14px] bg-[#F1F6FD] text-center leading-none">
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-[#0A6CF0]">{monthFmt.format(d(b.start))}</p>
        <p className="mt-1 text-xl font-bold tracking-[-0.04em]">{dayFmt.format(d(b.start))}</p>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: BookingStatus }) {
  const s = badge[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${s.cls}`}>
      <s.Icon className="size-3" aria-hidden="true" />
      {s.label}
    </span>
  );
}

function Actions({
  b,
  confirming,
  setConfirming,
  cancel,
}: {
  b: Booking;
  confirming: string | null;
  setConfirming: (id: string | null) => void;
  cancel: (id: string) => void;
}) {
  const meta = kindMeta[b.listing.kind];
  if (b.status === "upcoming" && confirming === b.id) {
    return (
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="text-[13px] text-[#0D121B]/70">Cancel this booking?</span>
        <Button variant="outline" size="sm" onClick={() => setConfirming(null)}>
          Keep it
        </Button>
        <Button variant="dark" size="sm" onClick={() => cancel(b.id)}>
          Yes, cancel
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {b.status === "upcoming" && (
        <Button variant="outline" size="sm" onClick={() => setConfirming(b.id)}>
          Cancel
        </Button>
      )}
      <Button href={kindMeta[b.listing.kind].href} variant={b.status === "upcoming" ? "outline" : "primary"} size="sm" rightIcon={<ArrowRight aria-hidden="true" />}>
        {b.status === "upcoming" ? "More" : "Book again"}: {meta.plural.toLowerCase()}
      </Button>
    </div>
  );
}

export default function BookingsView({ initial }: { initial: Booking[] }) {
  const [items, setItems] = useState(initial);
  const [tab, setTab] = useState<BookingStatus>("upcoming");
  const [confirming, setConfirming] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      upcoming: items.filter((b) => b.status === "upcoming").length,
      completed: items.filter((b) => b.status === "completed").length,
      cancelled: items.filter((b) => b.status === "cancelled").length,
    }),
    [items],
  );
  const upcoming = useMemo(() => items.filter((b) => b.status === "upcoming").sort((a, b) => a.start.localeCompare(b.start)), [items]);
  const next = upcoming[0];

  const shown = items
    .filter((b) => b.status === tab)
    .sort((a, b) => (tab === "upcoming" ? a.start.localeCompare(b.start) : b.start.localeCompare(a.start)));
  const current = tabs.find((t) => t.key === tab)!;

  const cancel = (id: string) => {
    setItems((all) => all.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)));
    setConfirming(null);
  };

  return (
    <div className="pt-1 lg:pt-4">
      {/* hero: same type as the home header, with a navy "next up" card standing at the right */}
      <header className="flex flex-col gap-6 pb-6 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
        <div className="min-w-0 max-w-[40rem]">
          <h1 className="text-balance text-[30px] font-bold leading-[1.05] tracking-[-0.05em] lg:text-4xl lg:leading-[1.02] xl:text-[3rem]">
            Your bookings<span className="text-[#0A6CF0]">.</span>
          </h1>
          <p className="mt-3 max-w-md text-[15px] leading-snug text-[#0D121B]/60 lg:mt-4 lg:text-base xl:text-lg">
            Every trip, ride and stay you have booked with our partner agencies, in one place.
          </p>
        </div>

        <div className="w-full shrink-0 rounded-[20px] bg-[#0D121B] p-4 ring-1 ring-white/10 lg:mr-4 lg:w-[22rem] xl:mr-8">
          {next ? (
            <>
              <p className="text-xs font-medium text-white/60">Next up</p>
              <p className="mt-1 truncate text-base font-semibold tracking-[-0.02em] text-white">{next.listing.title}</p>
              <p className="mt-0.5 text-[13px] text-white/60">
                {range(next)} · {next.listing.city}
              </p>
              <div className="mt-4 flex items-center justify-between gap-3">
                <p className="text-[13px] text-white/60">
                  {counts.upcoming} upcoming · {counts.completed} done
                </p>
                <Button href="/app" size="sm">
                  Book more
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs font-medium text-white/60">Next up</p>
              <p className="mt-1 text-base font-semibold tracking-[-0.02em] text-white">Nothing planned yet</p>
              <div className="mt-4">
                <Button href="/app" size="sm">
                  Start exploring
                </Button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* the flat white bar of segments, like the search bar */}
      <div className="rounded-[20px] bg-white p-1.5 ring-1 ring-[#0D121B]/10" role="tablist" aria-label="Booking status">
        <div className="grid grid-cols-3 gap-1">
          {tabs.map((t) => {
            const on = tab === t.key;
            return (
              <button
                key={t.key}
                role="tab"
                aria-selected={on}
                onClick={() => setTab(t.key)}
                className={`flex items-center justify-center gap-2 rounded-[14px] px-3 py-3 text-sm font-medium transition-colors ${focus} ${
                  on ? "bg-[#0D121B] text-white" : "text-[#0D121B]/65 hover:bg-[#F1F6FD] hover:text-[#0D121B]"
                }`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 text-xs ${on ? "bg-white/15 text-white" : "bg-[#F1F6FD] text-[#0D121B]/55"}`}>{counts[t.key]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {shown.length ? (
        <div className="mt-5 overflow-hidden rounded-[20px] bg-white ring-1 ring-[#0D121B]/10">
          {/* desktop: a real table */}
          <table className="hidden w-full text-left md:table">
            <thead className="bg-[#F1F6FD] text-xs font-medium text-[#0D121B]/55">
              <tr>
                <th scope="col" className="px-5 py-3 font-medium">Booking</th>
                <th scope="col" className="px-3 py-3 font-medium">Dates</th>
                <th scope="col" className="hidden px-3 py-3 font-medium xl:table-cell">Partner</th>
                <th scope="col" className="px-3 py-3 font-medium">Total</th>
                <th scope="col" className="px-3 py-3 font-medium">Status</th>
                <th scope="col" className="px-5 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0D121B]/8">
              {shown.map((b) => {
                const meta = kindMeta[b.listing.kind];
                return (
                  <tr key={b.id} className="transition-colors hover:bg-[#F1F6FD]/60">
                    <td className="px-5 py-4">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <DateBlock b={b} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold tracking-[-0.01em]">{b.listing.title}</p>
                          <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-[#0D121B]/55">
                            <MapPin className="size-3 shrink-0" aria-hidden="true" />
                            {meta.plural.replace(/s$/, "")} · {b.listing.city} · {b.ref}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-4 text-[13px]">
                      <p className="whitespace-nowrap">{range(b)}</p>
                      <p className="mt-0.5 text-xs text-[#0D121B]/55">
                        {b.qty} {b.unit}
                        {b.qty > 1 ? "s" : ""}
                      </p>
                    </td>
                    <td className="hidden px-3 py-4 text-[13px] text-[#0D121B]/70 xl:table-cell">{b.listing.partner}</td>
                    <td className="whitespace-nowrap px-3 py-4 text-sm font-semibold">{naira(b.total)}</td>
                    <td className="px-3 py-4">
                      <StatusPill status={b.status} />
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        <Actions b={b} confirming={confirming} setConfirming={setConfirming} cancel={cancel} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* phones: the same rows, stacked */}
          <ul className="divide-y divide-[#0D121B]/8 md:hidden">
            {shown.map((b) => {
              const meta = kindMeta[b.listing.kind];
              return (
                <li key={b.id} className="p-4">
                  <div className="flex gap-3.5">
                    <DateBlock b={b} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold tracking-[-0.01em]">{b.listing.title}</p>
                        <StatusPill status={b.status} />
                      </div>
                      <p className="mt-1 flex items-center gap-1 truncate text-xs text-[#0D121B]/55">
                        <MapPin className="size-3 shrink-0" aria-hidden="true" />
                        {meta.plural.replace(/s$/, "")} · {b.listing.city} · {b.listing.partner}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-[#0D121B]/55">
                        <CalendarDays className="size-3 shrink-0" aria-hidden="true" />
                        {range(b)} · {b.qty} {b.unit}
                        {b.qty > 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[15px] font-semibold">
                      {naira(b.total)} <span className="text-xs font-normal text-[#0D121B]/50">{b.ref}</span>
                    </p>
                    <Actions b={b} confirming={confirming} setConfirming={setConfirming} cancel={cancel} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <div className="mt-5">
          <EmptyState icon={CalendarDayIcon} title={current.title} text={current.text}>
            <Button href="/app">Start exploring</Button>
          </EmptyState>
        </div>
      )}
    </div>
  );
}