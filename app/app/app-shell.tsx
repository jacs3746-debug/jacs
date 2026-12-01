"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CalendarCheck, CarFront, House, Mail, ShieldHalf, UserRound, Warehouse, type LucideIcon } from "lucide-react";

type NavItem = { label: string; href: string; icon: LucideIcon; badge?: number; desktopOnly?: boolean };

/** Text links on desktop. Icons are only used by the phone bar. */
const nav: NavItem[] = [
  // { label: "Search", href: "/app#search", icon: House, desktopOnly: true },
  { label: "Home", href: "/app", icon: House },
  { label: "Bouncers", href: "/app/bouncers", icon: ShieldHalf },
  { label: "Cars", href: "/app/cars", icon: CarFront },
  { label: "Apartments", href: "/app/apartments", icon: Warehouse },
  { label: "Bookings", href: "/app/bookings", icon: CalendarCheck, badge: 2 },
];

const hasUnread = true; // wire to real messages later

export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => {
    if (href.includes("#")) return false;
    return href === "/app" ? pathname === "/app" : pathname.startsWith(href);
  };

  return (
    <div className="min-h-dvh bg-[#F1F6FD] text-[#0D121B] lg:bg-[#0A6CF0]">
      {/* sidebar: just a mark, text links, and two icons */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[216px] flex-col pl-5 pr-8 pb-8 pt-8 text-white lg:flex">
        <Link
          href="/"
          aria-label="JACS home"
          className="grid bg-[#C8F54A] text-[#0D121B] bg-[image:linear-gradient(rgba(255,255,255,0.28),rgba(255,255,255,0)_60%,rgba(0,0,0,0.04))] shadow-[0_1px_3px_rgba(13,18,27,0.25),inset_0_1px_0_rgba(255,255,255,0.55),inset_0_0_0_1px_rgba(13,18,27,0.12)]   size-8 place-items-center rounded-xl bg-[#C8F54A] text-lg font-extrabold text-[#0D121B] outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          J
        </Link>

        <nav className="mt-5 flex-1 overflow-y-auto" aria-label="Main">
          <ul className="space-y-5">
            {nav.map(({ label, href, badge }) => {
              const active = isActive(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`group relative flex items-center gap-2 text-[30px] font-semibold   outline-none transition-colors focus-visible:underline ${
                      active ? "text-white" : "text-white/60 hover:text-white"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -left-4 size-1.5 rounded-full bg-[#C8F54A] transition-opacity ${active ? "opacity-100" : "opacity-0 group-hover:opacity-60"}`}
                    />
                    {label}
                    {badge ? (
                      <span className=" bg-[#C8F54A] text-[#0D121B] bg-[image:linear-gradient(rgba(255,255,255,0.28),rgba(255,255,255,0)_60%,rgba(0,0,0,0.04))] shadow-[0_1px_3px_rgba(13,18,27,0.25),inset_0_1px_0_rgba(255,255,255,0.55),inset_0_0_0_1px_rgba(13,18,27,0.12)]  min-w-5 place-items-center rounded-full bg-[#C8F54A] px-1.5 text-[11px] font-bold leading-5 tracking-normal text-[#0D121B]">
                        {badge}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex flex-col gap-6">
          <Link
            href="/app/messages"
            aria-label="Messages"
            className="relative w-fit text-white/70 outline-none transition-colors hover:text-white focus-visible:text-white"
          >
            <Mail className="size-6" strokeWidth={1.7} aria-hidden="true" />
            {hasUnread ? <span className="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-[#C8F54A]" /> : null}
          </Link>
          <Link
            href="/app/account"
            aria-label="My account"
            className="w-fit text-white/70 outline-none transition-colors hover:text-white focus-visible:text-white"
          >
            <UserRound className="size-6" strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </div>
      </aside>

      {/* the big rounded panel */}
      <main className="lg:py-1 lg:pl-[216px] lg:pr-1">
        <div className="lg:min-h-[calc(100dvh-1.5rem)] lg:rounded-[28px] lg:bg-[#F1F6FD]">
          <div className="mx-auto max-w-[1360px] px-3 pb-28 pt-7 sm:px-8 lg:px-10 lg:pb-14 lg:pt-10">{children}</div>
        </div>
      </main>

      {/* phone bottom nav */}
      <nav aria-label="Main" className="fixed inset-x-3 bottom-3 z-30 flex justify-around rounded-2xl bg-[#0A6CF0] p-1 text-white lg:hidden">
        {nav
          .filter((i) => !i.desktopOnly)
          .map(({ label, href, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium ${active ? "bg-white/20" : "text-white/80"}`}
              >
                <Icon className="size-[20px]" strokeWidth={1.9} aria-hidden="true" />
                {label}
              </Link>
            );
          })}
      </nav>
    </div>
  );
}