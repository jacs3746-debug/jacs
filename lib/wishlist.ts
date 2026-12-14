"use client";

/* Put this file at lib/wishlist.ts.
   A tiny shared wishlist: the heart on every card and the /app/wishlist page read the same list, and it
   survives a refresh (saved in this browser). Each saved listing remembers WHEN it was saved, which the
   wishlist page uses for its rails. TODO: also save it to your server when people sign in. */

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

export type SavedEntry = { id: string; at: number }; // at = when it was saved (ms since 1970)

const KEY = "jacs:wishlist:v2";
const OLD_KEY = "jacs:wishlist"; // v1 only stored ids
const EMPTY: SavedEntry[] = [];

let entries: SavedEntry[] = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

const emit = () => subs.forEach((f) => f());

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    /* storage blocked: the list still works until the page is closed */
  }
}

function read() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const a = JSON.parse(raw);
      entries = Array.isArray(a)
        ? a.filter((e) => e && typeof e.id === "string" && typeof e.at === "number")
        : EMPTY;
      return;
    }
    // first run after the update: bring the old id-only list over, dated today
    const old = window.localStorage.getItem(OLD_KEY);
    const ids = old ? JSON.parse(old) : [];
    if (Array.isArray(ids) && ids.length) {
      const now = Date.now();
      entries = ids.map((id: unknown, i: number) => ({ id: String(id), at: now - i }));
      persist();
    }
  } catch {
    entries = EMPTY;
  }
}

function subscribe(cb: () => void) {
  if (!loaded) {
    loaded = true;
    read();
  }
  subs.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      read();
      emit();
    }
  };
  window.addEventListener("storage", onStorage); // another tab changed it
  return () => {
    subs.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useWishlist() {
  const list = useSyncExternalStore(subscribe, () => entries, () => EMPTY);
  const [ready, setReady] = useState(false); // false on the server and the first paint, so nothing flashes
  useEffect(() => setReady(true), []);

  const ids = useMemo(() => list.map((e) => e.id), [list]);
  const has = useCallback((id: string | number) => ids.includes(String(id)), [ids]);
  const toggle = useCallback((id: string | number) => {
    const k = String(id);
    entries = entries.some((e) => e.id === k) ? entries.filter((e) => e.id !== k) : [...entries, { id: k, at: Date.now() }];
    persist();
    emit();
  }, []);

  return { entries: list, ids, has, toggle, ready };
}