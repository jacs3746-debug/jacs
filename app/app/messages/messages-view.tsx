"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, MessageSquare, Send } from "lucide-react";
import { Button } from "@/app/components/button"; // adjust to wherever your Button lives
import type { Convo } from "./messages-data";

const initials = (s: string) =>
  s
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

function Avatar({ name, size = "size-11" }: { name: string; size?: string }) {
  return (
    <span className={`grid ${size} shrink-0 place-items-center rounded-full bg-[#F1F6FD] text-[13px] font-semibold text-[#0D121B]`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export default function MessagesView({ initial }: { initial: Convo[] }) {
  const [convos, setConvos] = useState(initial);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false); // phones: list first, then the thread
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const active = convos.find((c) => c.id === (activeId ?? convos[0]?.id));
  const totalUnread = convos.reduce((n, c) => n + c.unread, 0);

  // opening a thread marks it read (on desktop the first thread is open from the start)
  useEffect(() => {
    if (!active?.unread) return;
    const visible = mobileOpen || window.matchMedia("(min-width: 1024px)").matches;
    if (visible) setConvos((all) => all.map((c) => (c.id === active.id ? { ...c, unread: 0 } : c)));
  }, [active?.id, active?.unread, mobileOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [active?.id, active?.messages.length]);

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
    <div className="pt-1 lg:pt-4">
      <header className="pb-6">
        <h1 className="text-balance text-[30px] font-bold leading-[1.05] tracking-[-0.05em] lg:text-4xl lg:leading-[1.02] xl:text-[3rem]">
          Messages<span className="text-[#0A6CF0]">.</span>
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-snug text-[#0D121B]/60 lg:mt-4 lg:text-base xl:text-lg">
          {totalUnread ? `${totalUnread} unread from your partner agencies.` : "Chat with the partner agencies you book from."}
        </p>
      </header>

      {convos.length && active ? (
        <div className="grid h-[calc(100dvh-14rem)] min-h-[32rem] overflow-hidden rounded-[20px] bg-white ring-1 ring-[#0D121B]/10 lg:h-[calc(100dvh-17rem)] lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* conversation list */}
          <div className={`${mobileOpen ? "hidden" : "block"} overflow-y-auto border-[#0D121B]/8 lg:block lg:border-r`}>
            <ul className="divide-y divide-[#0D121B]/8">
              {convos.map((c) => {
                const last = c.messages[c.messages.length - 1];
                const on = c.id === active.id;
                return (
                  <li key={c.id}>
                    <button
                      onClick={() => open(c.id)}
                      aria-current={on}
                      className={`flex w-full items-center gap-3 px-4 py-3.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0A6CF0] ${
                        on ? "lg:bg-[#F1F6FD]" : "hover:bg-[#F1F6FD]/60"
                      }`}
                    >
                      <Avatar name={c.partner} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className={`truncate text-sm ${c.unread ? "font-semibold" : "font-medium"}`}>{c.partner}</span>
                          <span className="shrink-0 text-[11px] text-[#0D121B]/45">{last.time.split(",")[0]}</span>
                        </span>
                        <span className="block truncate text-xs text-[#0D121B]/50">{c.about}</span>
                        <span className={`mt-0.5 block truncate text-[13px] ${c.unread ? "text-[#0D121B]" : "text-[#0D121B]/60"}`}>
                          {last.from === "me" ? "You: " : ""}
                          {last.text}
                        </span>
                      </span>
                      {c.unread ? (
                        <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#0A6CF0] text-[11px] font-semibold text-white">{c.unread}</span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* the thread */}
          <section aria-label={`Conversation with ${active.partner}`} className={`${mobileOpen ? "flex" : "hidden"} min-h-0 flex-col lg:flex`}>
            <div className="flex items-center gap-3 border-b border-[#0D121B]/8 px-4 py-3">
              <div className="lg:hidden">
                <Button variant="outline" size="sm" leftIcon={<ChevronLeft aria-hidden="true" />} onClick={() => setMobileOpen(false)}>
                  Back
                </Button>
              </div>
              <Avatar name={active.partner} size="size-10" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{active.partner}</p>
                <p className="truncate text-xs text-[#0D121B]/55">
                  {active.about} · {active.city}
                </p>
              </div>
            </div>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-5">
              {active.messages.map((m) => (
                <div key={m.id} className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}>
                  <div className="max-w-[80%]">
                    <p
                      className={`whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[14px] leading-snug ${
                        m.from === "me" ? "rounded-br-md bg-[#0D121B] text-white" : "rounded-bl-md bg-[#F1F6FD] text-[#0D121B]"
                      }`}
                    >
                      {m.text}
                    </p>
                    <p className={`mt-1 text-[11px] text-[#0D121B]/45 ${m.from === "me" ? "text-right" : ""}`}>{m.time}</p>
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div className="flex items-end gap-2 border-t border-[#0D121B]/8 p-3">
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
                  className="block max-h-32 min-h-[40px] w-full resize-none rounded-[14px] bg-[#F1F6FD] px-3.5 py-2.5 text-[14px] text-[#0D121B] outline-none placeholder:text-[#0D121B]/45 focus-visible:ring-2 focus-visible:ring-[#0A6CF0]"
                />
              </label>
              <Button onClick={send} disabled={!draft.trim()} rightIcon={<Send aria-hidden="true" />}>
                Send
              </Button>
            </div>
          </section>
        </div>
      ) : (
        <div className="rounded-[20px] bg-white px-6 py-14 text-center ring-1 ring-[#0D121B]/10">
          <MessageSquare className="mx-auto size-6 text-[#0D121B]/40" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold">No messages yet.</p>
          <p className="mt-1 text-sm text-[#0D121B]/60">Message a partner from any listing and the chat shows up here.</p>
          <div className="mt-4 flex justify-center">
            <Button href="/">Start exploring</Button>
          </div>
        </div>
      )}
    </div>
  );
}
