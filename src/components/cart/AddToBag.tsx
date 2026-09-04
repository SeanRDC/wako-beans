"use client";

import { useEffect, useRef, useState } from "react";
import type { GrindId, SizeId } from "@/content/coffees";
import { useCart, type Plan } from "@/store/cart";

type Props = {
  slugs: string[];
  size?: SizeId;
  grind?: GrindId;
  qty?: number;
  plan?: Plan;
  label: string;
  className?: string;
};

/** Puts one or more bags in the bag, says so, and opens the drawer. */
export function AddToBag({ slugs, size = "250", grind = "whole", qty = 1, plan = "once", label, className = "button" }: Props) {
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function click() {
    for (const slug of slugs) add({ slug, size, grind, qty, plan });
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
    setTimeout(() => setOpen(true), 260);
  }

  return (
    <button type="button" className={className} onClick={click}>
      <span aria-live="polite">{added ? "In your bag" : label}</span>
    </button>
  );
}
