"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CarFront, House, Mail, ShieldHalf, UserRound, Warehouse } from "lucide-react";
// your custom icons live next to this file. Change the file name if yours is different.
import { CalendarDayIcon } from "./booking";
import { BuildingIcon } from "./building";
import { HomeIcon } from "./home";
import { CarIcon } from "./car";
import { LockIcon } from "./lock";
import { ChatIcon } from "./chat";
import { UserIcon } from "./user";
import { HeartIcon } from "./heart";


/**
 * Each item draws its own icon for the phone bar: `icon(active)`.
 * To use another of your icons, swap the one line. Pattern (the custom icons animate on hover, and the
 * class "ki-on" plays them from code, so the active tab plays its icon):
 *
 *    icon: (a) => <SomeIcon size={26} hue={255} className={a ? "ki-on" : ""} />
 *
 * Home, Bouncers, Cars and Apartments still use the old line icons until their files are wired in below.
 */
type NavItem = {
  label: string;
  href: string;
  icon: (active: boolean) => ReactNode;
  badge?: number;
  desktopOnly?: boolean;
};

const line = (active: boolean) => (active ? 2.2 : 1.8);

/** Text links on desktop. Icons are only used by the phone bar. */
const nav: NavItem[] = [
  // { label: "Search", href: "/app#search", icon: () => <House className="size-[22px]" />, desktopOnly: true },
  { 
    label: "Home", 
    href: "/app", 
    icon: (a) => <HomeIcon size={28} hue={255} className={a ? "ki-on" : ""}  /> 
  },
  { 
    label: "Wishlist", 
    href: "/app/bouncers", 
    icon: (a) => <HeartIcon className={`size-[28] ${a ? "ki-on" : ""}`} hue={255} /> 
  },
  { 
    label: "Messages", 
    href: "/app/messages", 
    badge: 12,
    icon: (a) => <ChatIcon className={`size-[28] ${a ? "ki-on" : ""}`} hue={255} /> 
  },
  { 
    label: "Account", 
    href: "/app/profile", 
    icon: (a) => <UserIcon className={`size-[28px] ${a ? "ki-on" : ""}`} hue={255} /> 
  },
  {
    label: "Bookings",
    href: "/app/bookings",
    icon: (a) => <CalendarDayIcon size={28} hue={255} className={a ? "ki-on" : ""} />,
    badge: 2,
  },
];

const hasUnread = true; // wire to real messages later

export default function AppShell({ children }: { children: any }) {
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
            href="/app/profile"
            aria-label="My account"
            className="w-fit text-white/70 outline-none transition-colors hover:text-white focus-visible:text-white"
          >
            <UserRound className="size-6" strokeWidth={1.7} aria-hidden="true" />
          </Link>
        </div>
      </aside>

      {/* the big rounded panel */}
      <main className="lg:py-1 lg:pl-[216px] lg:pr-1">
        <div className="lg:min-h-[calc(100dvh-2px)] h-full lg:rounded-[28px] lg:bg-[#ffffff]">
          <div className="mx-auto max-w-[1160px] px-3 pb-24 pt-7 sm:px-8 lg:px-10 lg:pb-14 lg:pt-10">{children}</div>
        </div>
      </main>

      {/* phone bottom nav: white, attached to the bottom edge, one thin line on top, no shadow */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#0D121B]/10 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <ul className="mx-auto flex max-w-lg">
          {nav
            .filter((i) => !i.desktopOnly)
            .map(({ label, href, icon, badge }) => {
              const active = isActive(href);
              return (
                <li key={href} className="flex-1">
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex h-[3.75rem] flex-col items-center justify-center gap-0.5 text-[11px] outline-none transition-colors focus-visible:bg-[#F1F6FD] ${
                      active ? "font-semibold text-[#0D121B]" : "font-medium text-[#0D121B]/50"
                    }`}
                  >
                    {/* the active tab gets a small blue tab on the top line */}
                    <span
                      aria-hidden="true"
                      className={`absolute left-1/2 top-[-1px] h-[3px] w-8 -translate-x-1/2 rounded-b-full bg-[#0A6CF0] transition-opacity duration-200 ${
                        active ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <span className="relative grid h-7 place-items-center">
                      {icon(active)}
                      {badge ? (
                        <span className="absolute -right-2.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-[#C8F54A] px-1 text-[10px] font-semibold leading-4 text-[#0D121B] ring-2 ring-white">
                          {badge}
                        </span>
                      ) : null}
                    </span>
                    {label}
                  </Link>
                </li>
              );
            })}
        </ul>
      </nav>
    </div>
  );
}