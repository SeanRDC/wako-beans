"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Order } from "./checkout";

/** Placed orders are kept in this browser, newest first, so they survive a reload and show in every tab. */
const KEY = "wako-beans-orders";
const KEEP = 20;

function parse(text: string | null): Order[] {
  if (!text) return [];
  try {
    const list = JSON.parse(text);
    return Array.isArray(list) ? (list as Order[]) : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: Order) {
  const list = [order, ...parse(localStorage.getItem(KEY))].slice(0, KEEP);
  localStorage.setItem(KEY, JSON.stringify(list));
}

const subscribe = (listener: () => void) => {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
};
const read = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const readOnServer = () => undefined;

/** Past orders, or undefined while the page is still server markup. */
export function useOrders(): Order[] | undefined {
  const text = useSyncExternalStore<string | null | undefined>(subscribe, read, readOnServer);
  return useMemo(() => (text === undefined ? undefined : parse(text)), [text]);
}
