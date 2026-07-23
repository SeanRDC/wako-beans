"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's clock, refreshed twice a minute and shared by every component
 * that asks. It is null on the server and during hydration, so anything worked
 * out from it appears only once the page is live, with no mismatch.
 */
let now: number | null = null;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    timer = setInterval(() => {
      now = Date.now();
      for (const l of listeners) l();
    }, 30_000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) clearInterval(timer);
  };
}

const read = () => (now ??= Date.now());
const readOnServer = () => null;

export function useNow(): Date | null {
  const time = useSyncExternalStore(subscribe, read, readOnServer);
  return time === null ? null : new Date(time);
}
