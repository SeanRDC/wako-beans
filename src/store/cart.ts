"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { coffeeBySlug, priceOf, type GrindId, type SizeId } from "@/content/coffees";

export type Line = { slug: string; size: SizeId; grind: GrindId; qty: number };

export const lineKey = (l: Pick<Line, "slug" | "size" | "grind">) => `${l.slug}:${l.size}:${l.grind}`;

export const FREE_SHIPPING_FROM = 1500;
export const SHIPPING = 120;
export const MAX_QTY = 12;

export function linePrice(line: Line) {
  const coffee = coffeeBySlug(line.slug);
  return coffee ? priceOf(coffee, line.size) * line.qty : 0;
}

type CartState = {
  lines: Line[];
  open: boolean;
  add: (line: Line) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      open: false,
      add: (line) =>
        set((state) => {
          const key = lineKey(line);
          const found = state.lines.some((l) => lineKey(l) === key);
          const lines = found
            ? state.lines.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(MAX_QTY, l.qty + line.qty) } : l))
            : [...state.lines, { ...line, qty: Math.min(MAX_QTY, line.qty) }];
          return { lines };
        }),
      setQty: (key, qty) =>
        set((state) => ({
          lines:
            qty <= 0
              ? state.lines.filter((l) => lineKey(l) !== key)
              : state.lines.map((l) => (lineKey(l) === key ? { ...l, qty: Math.min(MAX_QTY, qty) } : l)),
        })),
      remove: (key) => set((state) => ({ lines: state.lines.filter((l) => lineKey(l) !== key) })),
      clear: () => set({ lines: [] }),
      setOpen: (open) => set({ open }),
    }),
    {
      name: "wako-beans-bag",
      partialize: (state) => ({ lines: state.lines }),
      // The server renders an empty bag; the saved one is read after mount (see Providers).
      skipHydration: true,
    },
  ),
);

export function totals(lines: Line[]) {
  let subtotal = 0;
  let count = 0;
  for (const line of lines) {
    if (!coffeeBySlug(line.slug)) continue;
    subtotal += linePrice(line);
    count += line.qty;
  }
  const shipping = count === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
  return { subtotal, count, shipping, total: subtotal + shipping };
}
