"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { CheckCheck, ChevronLeft, MessagesSquare, Search, Send } from "lucide-react";
import { Button } from "@/app/components/button"; // adjust to wherever your Button lives
import EmptyState from "../empty-state";
import type { Convo, Msg } from "./messages-data";
import { ChatIcon } from "../chat";

/* Borderless: panels float on soft shadows, rows are separated by space, and the chat bubbles use the bubble
   recipe: 16px radius, 6px 10px padding, no border, and a 1px / 0.5px blur shadow at 10%. */
const panel = "overflow-hidden rounded-[20px] bg-white shadow-[0_1px_2px_rgba(13,18,27,0.05),0_6px_20px_rgba(13,18,27,0.05)]";
const bubbleShadow = "shadow-[0_1px_0.5px_0_rgba(0,0,0,0.1)]";
const iconBtn = "!size-9 !rounded-full !px-0 !gap-0 [&_svg]:!size-[18px]"; // round icon-only Button

const initials = (s: string) =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

/* solid brand colours, picked from the name, so every agency is easy to tell apart (and never washed out) */
const tones = [
  "bg-[#0D121B] text-white",
  "bg-[#0A6CF0] text-white",
  "bg-[#C8F54A] text-[#0D121B]",
  "bg-[#DCE7F8] text-[#0A6CF0]",
];
const toneFor = (name: string) => tones[Array.from(name).reduce((n, ch) => n + ch.charCodeAt(0), 0) % tones.length];

function Avatar({ name, size = "size-10" }: { name: string; size?: string }) {
  return (
    <span className={`grid ${size} shrink-0 place-items-center rounded-full text-[12px] font-semibold tracking-tight ${toneFor(name)}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

/* "Dec 10, 9:41 AM" -> { day: "Dec 10", clock: "9:41 AM" }.  "Just now" has no day. */
function parseTime(t: string): { day: string | null; clock: string } {
  const i = t.indexOf(", ");
  return i > 0 ? { day: t.slice(0, i), clock: t.slice(i + 2) } : { day: null, clock: t };
}

function Bubble({ m, first }: { m: Msg; first: boolean }) {
  const mine = m.from === "me";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"} ${first ? "mt-3" : "mt-1"}`}>
      <div className={`flex max-w-[82%] ${mine ? " rounded-br-none" : "rounded-bl-none"} flex-col rounded-2xl px-2.5 py-1.5 text-[#0D121B] ${bubbleShadow} ${mine ? "bg-[#C8F54A]" : "bg-white"}`}>
        <p className="whitespace-pre-wrap break-words text-[14px] leading-[1.35]">{m.text}</p>
        <span className="mt-0.5 self-end text-[10px] leading-none text-[#0D121B]/45">{parseTime(m.time).clock}</span>
      </div>
    </div>
  );
}

const chip = (on: boolean) =>
  `rounded-full px-3 py-1.5 text-[13px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0A6CF0] ${
    on ? "bg-[#0D121B] text-white" : "bg-[#F1F6FD] text-[#0D121B]/70 hover:text-[#0D121B]"
  }`;

export default function MessagesView({ initial }: { initial: Convo[] }) {
  const [convos, setConvos] = useState(initial);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false); // phones: list first, then the thread
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const active = convos.find((c) => c.id === (activeId ?? convos[0]?.id));
  const totalUnread = convos.reduce((n, c) => n + c.unread, 0);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return convos.filter((c) => (!unreadOnly || c.unread > 0) && (!q || `${c.partner} ${c.about} ${c.city}`.toLowerCase().includes(q)));
  }, [convos, query, unreadOnly]);

  // opening a thread marks it read (on desktop the first thread is open from the start)
  useEffect(() => {
    if (!active?.unread) return;
    const shown = mobileOpen || window.matchMedia("(min-width: 1024px)").matches;
    if (shown) setConvos((all) => all.map((c) => (c.id === active.id ? { ...c, unread: 0 } : c)));
  }, [active?.id, active?.unread, mobileOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [active?.id, active?.messages.length, mobileOpen]);

  const open = (id: string) => {
    setActiveId(id);
    setMobileOpen(true);
  };

  const send = () => {
    const text = draft.trim();
    if (!text || !active) return;
    setConvos((all) =>
      all.map((c) => (c.id === active.id ? { ...c, messages: [...c.messages, { id: `${c.id}-m${c.messages.length + 1}`, from: "me", text, time: "Just now" }] } : c)),
    );
    setDraft("");
  };

  return (
    <div className="pt-1">
      {/* on phones the title steps aside while a chat is open, so the chat gets the whole screen */}
      
        <header className="flex items-start justify-between gap-4 pb-8 lg:pb-10">
              <div className="min-w-0 max-w-[40rem]">
                <h1 className="text-balance text-[30px] font-bold leading-[1.05] tracking-[-0.05em] lg:text-4xl lg:leading-[1.02] xl:text-[3rem]">
                  Chats<span className="text-[#0A6CF0]">.</span>
                </h1>
                <p className="mt-3 max-w-md text-[15px] leading-snug text-[#0D121B]/60 lg:mt-4 lg:text-base xl:text-lg">
                  {totalUnread ? `${totalUnread} unread from your partner agencies.` : "Chat with the partner agencies you book from."}
                </p>
              </div>
      
              {/* a big tilted heart, top right (decoration only) */}
              <div className="pointer-events-none relative mr-1 shrink-0 select-none lg:mr-6 xl:mr-10" aria-hidden="true">
                <ChatIcon className="absolute -left-5 top-3 size-16 -rotate-[18deg]  sm:size-20 lg:-left-8 lg:top-6 lg:size-24 ki-on" />
                <ChatIcon
                className={`relative size-24 rotate-[14deg]  drop-shadow-[0_2px_4px_rgba(13,18,27,0.2)] sm:size-32 lg:size-40 xl:size-48 ki-on`} hue={255}
                  
                  
                />
              </div>
            </header>

      {convos.length && active ? (
        <div
          className={`grid min-h-[30rem] gap-3 lg:h-[calc(100dvh-17rem)] lg:grid-cols-[360px_minmax(0,1fr)] ${
            mobileOpen ? "h-[calc(100dvh-9rem)]" : "h-[calc(100dvh-14rem)]"
          }`}
        >
          {/* LEFT: the chats */}
          <aside aria-label="Chats" className={`${mobileOpen ? "hidden" : "flex"} ${panel} min-h-0 flex-col lg:flex`}>
            <div className="space-y-3 p-4 pb-2">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-semibold tracking-[-0.02em]">Chats</h2>
                <span className="text-xs text-[#0D121B]/50">{convos.length} partners</span>
              </div>
              <label className="flex h-10 items-center gap-2.5 rounded-[14px] bg-[#F1F6FD] px-3.5 focus-within:ring-2 focus-within:ring-[#0A6CF0]">
                <Search className="size-4 shrink-0 text-[#0D121B]/45" aria-hidden="true" />
                <span className="sr-only">Search chats</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search chats"
                  className="w-full bg-transparent text-[14px] text-[#0D121B] outline-none placeholder:text-[#0D121B]/45"
                />
              </label>
              <div className="flex gap-1.5">
                <button onClick={() => setUnreadOnly(false)} aria-pressed={!unreadOnly} className={chip(!unreadOnly)}>
                  All
                </button>
                <button onClick={() => setUnreadOnly(true)} aria-pressed={unreadOnly} className={chip(unreadOnly)}>
                  Unread{totalUnread ? ` ${totalUnread}` : ""}
                </button>
              </div>
            </div>

            <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-2 pb-2">
              {visible.map((c) => {
                const last = c.messages[c.messages.length - 1];
                const on = c.id === active.id;
                return (
                  <li key={c.id}>
                    <button
                      onClick={() => open(c.id)}
                      aria-current={on}
                      className={`flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-[#0A6CF0] ${
                        on ? "lg:bg-[#F1F6FD]" : "hover:bg-[#F1F6FD]/70"
                      }`}
                    >
                      <Avatar name={c.partner} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className={`truncate text-[14px] ${c.unread ? "font-semibold" : "font-medium"}`}>{c.partner}</span>
                          <span className={`shrink-0 text-[11px] ${c.unread ? "font-medium text-[#0A6CF0]" : "text-[#0D121B]/45"}`}>
                            {parseTime(last.time).day ?? "Now"}
                          </span>
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[13px]">
                          {last.from === "me" ? <CheckCheck className="size-3.5 shrink-0 text-[#0A6CF0]" aria-label="Sent" /> : null}
                          <span className={`truncate ${c.unread ? "font-medium text-[#0D121B]" : "text-[#0D121B]/55"}`}>{last.text}</span>
                          {c.unread ? (
                            <span className="ml-auto grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-[#0A6CF0] px-1.5 text-[11px] font-semibold text-white">{c.unread}</span>
                          ) : null}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
              {visible.length === 0 ? <li className="px-3 py-10 text-center text-sm text-[#0D121B]/55">No chats found.</li> : null}
            </ul>
          </aside>

          {/* RIGHT: the chat, on a soft blue "wall" so the white bubbles lift off it */}
          <section
            aria-label={`Conversation with ${active.partner}`}
            className={`${mobileOpen ? "flex" : "hidden"} min-h-0 flex-col overflow-hidden rounded-[20px] bg-[#E9F0FB] shadow-[0_1px_2px_rgba(13,18,27,0.05),0_6px_20px_rgba(13,18,27,0.05)] lg:flex`}
          >
            <div className="relative z-10 flex items-center gap-2.5 bg-white px-3 py-2.5 shadow-[0_1px_0.5px_0_rgba(0,0,0,0.08)] sm:px-4">
              <div className="lg:hidden">
                <Button variant="outline" size="sm" className={iconBtn} aria-label="Back to chats" onClick={() => setMobileOpen(false)}>
                  <ChevronLeft strokeWidth={2.2} aria-hidden="true" />
                </Button>
              </div>
              <Avatar name={active.partner} size="size-9" />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold leading-tight">{active.partner}</p>
                <p className="truncate text-xs leading-tight text-[#0D121B]/55">
                  {active.about} · {active.city}
                </p>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-1 sm:px-5">
              {(() => {
                let lastDay: string | null = null;
                return active.messages.map((m, i) => {
                  const { day } = parseTime(m.time);
                  const showDay = day !== null && day !== lastDay;
                  if (day) lastDay = day;
                  const first = i === 0 || active.messages[i - 1].from !== m.from || showDay;
                  return (
                    <Fragment key={m.id}>
                      {showDay ? (
                        <div className="mt-4 flex justify-center">
                          <span className={`rounded-full bg-white px-3 py-1 text-[11px] font-medium text-[#0D121B]/60 ${bubbleShadow}`}>{day}</span>
                        </div>
                      ) : null}
                      <Bubble m={m} first={first} />
                    </Fragment>
                  );
                });
              })()}
              <div ref={endRef} />
            </div>

            <div className="flex items-end gap-2 p-2.5 sm:p-3">
              <label className="min-w-0 flex-1">
                <span className="sr-only">Write a message</span>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  rows={1}
                  placeholder="Write a message"
                  className={`block max-h-32 min-h-[40px] w-full resize-none rounded-full bg-white px-4 py-2.5 text-[14px] text-[#0D121B] outline-none placeholder:text-[#0D121B]/45 focus-visible:ring-2 focus-visible:ring-[#0A6CF0] ${bubbleShadow}`}
                />
              </label>
              <Button onClick={send} disabled={!draft.trim()} aria-label="Send message" className="!size-10 !rounded-full !px-0 !gap-0 [&_svg]:!size-[18px]">
                <Send aria-hidden="true" />
              </Button>
            </div>
          </section>
        </div>
      ) : (
        <EmptyState icon={MessagesSquare} title="No messages yet" text="Message a partner from any listing and your chat will show up here, so you never lose a reply.">
          <Button href="/app">Start exploring</Button>
        </EmptyState>
      )}
    </div>
  );
}