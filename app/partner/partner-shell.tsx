"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeftRight, BadgeCheck, Bell } from "lucide-react";
import { Button } from "@/app/components/button"; // <- same path as the rest of the app

import AddMenu from "./add-menu";
import { partner } from "./partner-data";
import { CalendarDayIcon } from "../app/booking";
import { WalletIcon } from "./wallet-icon";
import { UsersIcon } from "./users-icon";
import { GridIcon } from "./grid-icon";
import { LockIcon } from "../app/lock";

type NavItem = { label: string; short: string; href: string; icon: any; badge?: number };

/** Plain-English labels: a fleet owner or a host should understand every one in two seconds. */
const nav: NavItem[] = [
  { label: "Overview", short: "Overview", href: "/partner", icon: GridIcon },
  { label: "My listings", short: "Listings", href: "/partner/listings", icon:  LockIcon},
  { label: "Bookings", short: "Bookings", href: "/partner/bookings", icon: CalendarDayIcon, badge: 2 },
  { label: "Wallet", short: "Wallet", href: "/partner/wallet", icon: WalletIcon },
  { label: "Team & documents", short: "Team", href: "/partner/team", icon: UsersIcon },
];

const field =
  "h-10 rounded-[10px] bg-white px-3 text-sm font-medium text-[#0D121B] outline-none antialiased bg-[image:linear-gradient(rgba(13,18,27,0.03),rgba(13,18,27,0)_45%,rgba(255,255,255,0.6))] shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_1px_2px_rgba(13,18,27,0.06),inset_0_0_0_1px_rgba(13,18,27,0.14)] focus:shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_0_0_1.5px_#0A6CF0,0_0_0_3px_rgba(10,108,240,0.16)]";

export default function PartnerShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/partner" ? pathname === "/partner" : pathname.startsWith(href));
  const activeIndex = nav.findIndex((n) => isActive(n.href));

  return (
    <div className="min-h-dvh bg-[#F1F6FD] text-[#0D121B] lg:bg-[#0A6CF0]">
      {/* ---------- sidebar (desktop) ---------- */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] flex-col px-4 pb-4 pt-6 text-white lg:flex">
        <div className="mb-8 flex items-center gap-3 px-2">
          <span className="grid size-10 place-items-center rounded-xl bg-[#C8F54A] text-lg font-extrabold text-[#0D121B]">J</span>
          <div className="leading-tight">
            <p className="text-xl font-bold tracking-[-0.05em]">JACS</p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/65">Partner portal</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1" aria-label="Partner">
          {nav.map(({ label, href, icon: Icon, badge }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-12 items-center gap-3 rounded-xl px-3.5 text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white ${
                  active ? "bg-white text-[#0A6CF0]" : "text-white/85 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="size-7 shrink-0" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {badge ? <span className="grid min-w-5 place-items-center rounded-full bg-[#C8F54A] px-1.5 text-[11px] font-bold leading-5 text-[#0D121B]">{badge}</span> : null}
              </Link>
            );
          })}
        </nav>

        <Button href="/app" variant="glass" size="lg" leftIcon={<ArrowLeftRight aria-hidden="true" />} className="w-full">
          Customer view
        </Button>
      </aside>

      {/* ---------- main panel ---------- */}
      <main className="lg:py-1 lg:pl-[236px] lg:pr-1">
        <div className="lg:min-h-[calc(100dvh-1.5rem)] lg:rounded-[28px] lg:bg-[#F1F6FD]">
          {/* top bar: who you are, city filter, notifications, add */}
          <header className="sticky top-0 z-30 flex items-center gap-3 bg-[#F1F6FD] px-3 py-3 sm:px-8 lg:rounded-t-[28px] lg:px-10 lg:py-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#C8F54A] text-sm font-extrabold">{partner.initials}</span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[15px] font-medium">{partner.name}</p>
                <p className="mt-1 flex items-center gap-2 text-xs text-[#0D121B]/60">
                  <span className="truncate">{partner.types}</span>
                  {partner.verified ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#C8F54A]/60 px-2 py-0.5 font-medium text-[#0D121B] max-sm:hidden">
                      <BadgeCheck className="size-3.5" aria-hidden="true" />
                      Verified partner
                    </span>
                  ) : (
                    <span className="rounded-full bg-[#D92D20]/10 px-2 py-0.5 font-medium text-[#D92D20]">Action required</span>
                  )}
                </p>
              </div>
            </div>

            <label className="max-sm:hidden">
              <span className="sr-only">City</span>
              <select defaultValue="all" className={field}>
                <option value="all">All cities</option>
                <option>Abuja</option>
                <option>Lagos</option>
              </select>
            </label>

            <button
              type="button"
              aria-label="Notifications"
              className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#0D121B] shadow-[0_1px_2px_rgba(13,18,27,0.08),inset_0_0_0_1px_rgba(13,18,27,0.1)] outline-none transition-colors hover:bg-[#F7FAFF] focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
            >
              <Bell className="size-5" strokeWidth={1.9} aria-hidden="true" />
              <span className="absolute right-3 top-3 size-2 rounded-full bg-[#0A6CF0] ring-2 ring-white" />
            </button>

            <AddMenu />
          </header>

          <div className="mx-auto max-w-[1360px] px-3 pb-28 pt-3 sm:px-8 lg:px-10 lg:pb-14">{children}</div>
        </div>
      </main>

      {/* ---------- phone bottom bar: icons, a blue blob slides to the active tab ---------- */}
      <nav aria-label="Partner" className="fixed inset-x-4 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-full bg-white p-2 shadow-[0_10px_32px_-8px_rgba(13,18,27,0.22)] lg:hidden">
        <div className="relative flex">
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.34,1.45,0.64,1)] motion-reduce:transition-none"
            style={{ width: `${100 / nav.length}%`, transform: `translateX(${Math.max(activeIndex, 0) * 100}%)`, opacity: activeIndex < 0 ? 0 : 1 }}
          >
            <span className="block h-full w-full rounded-full bg-[#0A6CF0]" />
          </span>
          {nav.map(({ short, href, icon: Icon }, i) => (
            <Link
              key={href}
              href={href}
              aria-current={i === activeIndex ? "page" : undefined}
              className="relative z-10 grid h-12 flex-1 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
            >
              <Icon className={`size-6 transition-colors duration-300 ${i === activeIndex ? "text-white" : "text-[#0D121B]/50"}`} aria-hidden="true" />
              <span className="sr-only">{short}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}