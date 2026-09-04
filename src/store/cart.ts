"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { coffeeBySlug, coffees, priceOf, type GrindId, type SizeId } from "@/content/coffees";

/** How often a line comes: once, or on a standing order every two or four weeks. */
export const plans = [
  { id: "once", label: "One time" },
  { id: "2w", label: "Every 2 weeks" },
  { id: "4w", label: "Every 4 weeks" },
] as const;
export type Plan = (typeof plans)[number]["id"];

export type Line = { slug: string; size: SizeId; grind: GrindId; qty: number; plan?: Plan };

const planOf = (l: Pick<Line, "plan">): Plan => l.plan ?? "once";

export const lineKey = (l: Pick<Line, "slug" | "size" | "grind" | "plan">) => `${l.slug}:${l.size}:${l.grind}:${planOf(l)}`;

export const FREE_SHIPPING_FROM = 1500;
export const SHIPPING = 120;
export const MAX_QTY = 12;
/** A standing order is a tenth cheaper. */
export const STANDING_OFF = 0.1;
/** One 250 g bag of each of the five, bought once, is "the whole hill": this much comes off each set. */
export const SET_OFF = 240;

/** Price of one bag on this line, in pesos. */
export function unitPrice(line: Pick<Line, "slug" | "size" | "plan">) {
  const coffee = coffeeBySlug(line.slug);
  if (!coffee) return 0;
  const full = priceOf(coffee, line.size);
  return planOf(line) === "once" ? full : Math.round((full * (1 - STANDING_OFF)) / 10) * 10;
}

export const linePrice = (line: Line) => unitPrice(line) * line.qty;

export const planLabel = (line: Pick<Line, "plan">) => plans.find((p) => p.id === planOf(line))?.label ?? "One time";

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

/** How many complete sets of five are in the bag: the fewest one-time 250 g bags of any one coffee. */
export function setsIn(lines: Line[]) {
  return Math.min(
    ...coffees.map((coffee) =>
      lines.filter((l) => l.slug === coffee.slug && l.size === "250" && planOf(l) === "once").reduce((sum, l) => sum + l.qty, 0),
    ),
  );
}

export function totals(lines: Line[]) {
  let subtotal = 0;
  let count = 0;
  for (const line of lines) {
    if (!coffeeBySlug(line.slug)) continue;
    subtotal += linePrice(line);
    count += line.qty;
  }
  const discount = setsIn(lines) * SET_OFF;
  const goods = subtotal - discount;
  const shipping = count === 0 || goods >= FREE_SHIPPING_FROM ? 0 : SHIPPING;
  return { subtotal, count, discount, shipping, total: goods + shipping };
}
