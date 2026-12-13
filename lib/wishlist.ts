"use client";

/* Put this file at lib/wishlist.ts.
   A tiny shared wishlist: the heart on every card and the /app/wishlist page read the same list, and it
   survives a refresh (saved in this browser). TODO: also save it to your server when people sign in. */

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

const KEY = "jacs:wishlist";
const EMPTY: string[] = [];

let ids: string[] = EMPTY;
let loaded = false;
const subs = new Set<() => void>();

const emit = () => subs.forEach((f) => f());

function read() {
  try {
    const raw = window.localStorage.getItem(KEY);
    const a = raw ? JSON.parse(raw) : [];
    ids = Array.isArray(a) ? a.map(String) : EMPTY;
  } catch {
    ids = EMPTY;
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

function save(next: string[]) {
  ids = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked: the list still works until the page is closed */
  }
  emit();
}

export function useWishlist() {
  const list = useSyncExternalStore(subscribe, () => ids, () => EMPTY);
  const [ready, setReady] = useState(false); // false on the server and the first paint, so nothing flashes
  useEffect(() => setReady(true), []);

  const has = useCallback((id: string | number) => list.includes(String(id)), [list]);
  const toggle = useCallback((id: string | number) => {
    const k = String(id);
    save(ids.includes(k) ? ids.filter((x) => x !== k) : [...ids, k]);
  }, []);

  return { ids: list, has, toggle, ready };
}
