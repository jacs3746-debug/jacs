"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CarFront, Plus, ShieldHalf, Warehouse, X } from "lucide-react";
import { Button } from "@/app/components/button"; // <- same path as the rest of the app

const tiles = [
  { key: "bouncers", label: "Add bouncers", hint: "A security team or package", icon: ShieldHalf, chip: "bg-[#0D121B] text-white" },
  { key: "cars", label: "Add a car", hint: "Self-drive or with a driver", icon: CarFront, chip: "bg-[#0A6CF0] text-white" },
  { key: "apartments", label: "Add an apartment", hint: "A short-let stay", icon: Warehouse, chip: "bg-[#C8F54A] text-[#0D121B]" },
];

const wide = "max-sm:!w-12 max-sm:!gap-0 max-sm:!px-0 sm:!w-[9.5rem]";

/**
 * The "+" button. Click it and the page blurs, the plus turns into an X, and one tile per thing a
 * partner can list fades up. Everything open lives in a portal so it can sit above the sticky top bar.
 */
export default function AddMenu() {
  const trigger = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [rect, setRect] = useState<{ top: number; left: number; width: number; height: number; bottom: number } | null>(null);

  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const show = () => {
    const r = trigger.current?.getBoundingClientRect();
    if (r) setRect({ top: r.top, left: r.left, width: r.width, height: r.height, bottom: r.bottom });
    setOpen(true);
  };

  return (
    <>
      <div ref={trigger}>
        <Button onClick={show} aria-haspopup="menu" aria-expanded={open} leftIcon={<Plus aria-hidden="true" />} className={wide}>
          <span className="max-sm:sr-only">Add listing</span>
        </Button>
      </div>

      {mounted && rect
        ? createPortal(
            <>
              <div
                aria-hidden="true"
                onClick={() => setOpen(false)}
                className={`fixed inset-0 z-40 bg-[#F1F6FD]/65 backdrop-blur-xl transition-[opacity,visibility] duration-300 ${open ? "visible opacity-100" : "invisible opacity-0"}`}
              />

              {/* the X sits exactly where the plus was */}
              <div
                className={`fixed z-50 transition-[opacity,visibility] duration-200 ${open ? "visible opacity-100" : "invisible opacity-0"}`}
                style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
              >
                <Button variant="dark" onClick={() => setOpen(false)} leftIcon={<X aria-hidden="true" />} className={`${wide} !w-full`}>
                  <span className="max-sm:sr-only">Close</span>
                </Button>
              </div>

              <div
                role="menu"
                aria-label="What would you like to add?"
                className={`fixed inset-x-0 z-50 flex justify-center gap-2.5 px-3 sm:gap-3 ${open ? "visible" : "invisible"}`}
                style={{ top: rect.bottom + 16 }}
              >
                {tiles.map(({ key, label, hint, icon: Icon, chip }, i) => (
                  <Link
                    key={key}
                    role="menuitem"
                    href={`/partner/listings/new?type=${key}`}
                    onClick={() => setOpen(false)}
                    tabIndex={open ? 0 : -1}
                    style={{ transitionDelay: open ? `${60 + i * 70}ms` : "0ms" }}
                    className={`group flex size-[7.6rem] flex-col justify-between rounded-2xl bg-white/70 p-3.5 text-left outline-none transition-[opacity,transform,background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white focus-visible:ring-2 focus-visible:ring-[#0A6CF0] sm:size-40 sm:p-4 ${
                      open ? "translate-y-0 scale-100 opacity-100" : "-translate-y-3 scale-90 opacity-0"
                    } shadow-[0_1px_2px_rgba(13,18,27,0.06),inset_0_0_0_1px_rgba(13,18,27,0.06)] hover:shadow-[0_10px_28px_-10px_rgba(13,18,27,0.28),inset_0_0_0_1px_rgba(13,18,27,0.06)]`}
                  >
                    <span className={`grid size-9 place-items-center rounded-full ${chip}`}>
                      <Icon className="size-[18px]" strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[15px] font-semibold leading-tight tracking-[-0.02em] sm:text-base">{label}</span>
                      <span className="mt-1 hidden text-xs leading-snug text-[#0D121B]/55 sm:block">{hint}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}
