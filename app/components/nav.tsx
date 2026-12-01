"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "./button";

/**
 * JACS navbar
 * Desktop: logo left, links centred, one CTA right. Transparent over the
 * hero, frosted navy after you scroll.
 * Mobile: "Menu" + round button, opens a full-screen blue menu with big
 * stacked links (same idea as your reference, in our colours).
 *
 * Section ids to add later: services, how-it-works, drivers, safety, faq.
 */

const links = [
  { label: "Services", href: "#services" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Drivers & partners", href: "#drivers" },
  { label: "Safety", href: "#safety" },
  { label: "FAQ", href: "#faq" },
];

const services = ["Bouncers", "Car rentals", "Apartment rentals"];

function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="JACS home"
      className="flex items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      <span className="grid size-8 -rotate-6 place-items-center rounded-[10px] border-2 border-white bg-[#C8F54A] text-[17px] font-extrabold leading-none text-[#0D121B] shadow-[0_4px_12px_-4px_rgba(6,40,110,0.6)]">
        J
      </span>
      <span className="text-xl font-bold tracking-tight text-white">jacs</span>
    </Link>
  );
}


export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // lock page scroll while the mobile menu is open
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);
  const frosted = scrolled && !open;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          frosted
            ? "bg-[#0D121B]/85 shadow-[inset_0_-1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 md:grid md:grid-cols-[1fr_auto_1fr]">
          <div className="justify-self-start">
            <Logo onClick={close} />
          </div>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-1.5 text-[15px] span-content text-white/90 transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3 justify-self-end">
            <Button
              href="/app"
              size="sm"
              className="hidden md:inline-flex"
            >
              Get started
            </Button>

            {/* mobile: "Menu" + round button */}
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-3 rounded-full text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white md:hidden"
            >
              <span
                className={`text-sm sr-only font-medium text-white/90 transition-opacity duration-200 ${
                  open ? "opacity-0" : "opacity-100"
                }`}
              >
                Menu
              </span>
              <span className="grid size-10 place-items-center rounded-full border border-white/50 bg-white/10 backdrop-blur transition-colors duration-200 hover:bg-white/20">
                <svg viewBox="0 0 24 24" className="size-7" fill="none" aria-hidden="true">
                  {open ? (
                    <path d="M7 7l10 10M17 7L7 17" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                  ) : (
                    <path d="M7 9.5h10M7 14.5h10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                  )}
                </svg>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* mobile full-screen menu (sibling of the header on purpose, so the
          header's blur can't trap this fixed layer) */}
      <div
        id="mobile-menu"
        data-lenis-prevent
        aria-hidden={!open}
        inert={!open}
        className={`fixed inset-0 z-40 bg-gradient-to-b from-[#0A6CF0] via-[#1E8BFF] to-[#8CCBFF] transition-[opacity,visibility] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <div className="flex h-full flex-col justify-between overflow-y-auto px-6 pb-8 pt-24">
          <nav aria-label="Mobile">
            <ul className="space-y-1">
              {links.map((l, i) => (
                <li key={l.href} className="overflow-hidden">
                  <Link
                    href={l.href}
                    onClick={close}
                    style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
                    className={`block py-1 text-[44px] font-bold leading-[1.1] tracking-[-0.045em] text-white transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      open ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-8">
            <ul className="space-y-1.5">
              {services.map((s) => (
                <li key={s}>
                  <Link
                    href="#services"
                    onClick={close}
                    className="text-lg font-semibold tracking-tight text-white/75 transition-colors hover:text-white"
                  >
                    {s}
                  </Link>
                </li>
              ))}
            </ul>

            <Button
              href="/app"
              size="lg"
              className="w-full"
              onClick={close}
            >
              Get started
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}