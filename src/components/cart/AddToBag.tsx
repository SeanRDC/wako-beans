"use client";

import type { GrindId, SizeId } from "@/content/coffees";
import { useCart } from "@/store/cart";

type Props = {
  slugs: string[];
  size?: SizeId;
  grind?: GrindId;
  qty?: number;
  label: string;
  className?: string;
};

/** Puts one or more bags in the bag. */
export function AddToBag({ slugs, size = "250", grind = "whole", qty = 1, label, className = "button" }: Props) {
  const add = useCart((s) => s.add);

  function click() {
    for (const slug of slugs) add({ slug, size, grind, qty });
  }

  return (
    <button type="button" className={className} onClick={click}>
      <span>{label}</span>
    </button>
  );
}
