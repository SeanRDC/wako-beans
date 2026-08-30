"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { totals, useCart } from "@/store/cart";
import { TLink } from "./TLink";
import "@/styles/bar.css";

/**
 * The bar: wordmark, a few links, the bag. It takes the colours of whatever field
 * is under it, hides while you scroll down and comes back when you scroll up.
 */
export function Bar() {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const { count } = totals(lines);
  const [hidden, setHidden] = useState(false);
  const [bump, setBump] = useState(false);
  const lastCount = useRef(count);

  useEffect(() => {
    if (count > lastCount.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 450);
      lastCount.current = count;
      return () => clearTimeout(t);
    }
    lastCount.current = count;
  }, [count]);

  useEffect(() => {
    const bar = ref.current;
    if (!bar) return;
    let frame = 0;
    let lastY = window.scrollY;

    const paint = () => {
      frame = 0;
      const y = window.scrollY;
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 240);
        lastY = y;
      }
      const under = document
        .elementsFromPoint(window.innerWidth / 2, 28)
        .find((el) => !bar.contains(el) && el.closest("[data-field]"));
      const field = under?.closest<HTMLElement>("[data-field]");
      if (!field) return;
      const style = getComputedStyle(field);
      const ground = style.getPropertyValue("--ground").trim();
      const ink = style.getPropertyValue("--ink").trim();
      bar.style.setProperty("--bar-ink", field.dataset.barInk ?? ink);
      bar.style.setProperty("--bar-ground-solid", field.dataset.barInk ? "#1e1c1b" : ground);
      bar.style.setProperty("--bar-ground", field.dataset.bar === "clear" ? "transparent" : ground);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };

    paint();
    const settle = setTimeout(paint, 400);
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      clearTimeout(settle);
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, [pathname]);

  return (
    <header ref={ref} className="bar" data-hidden={hidden}>
      <TLink href="/" className="bar-mark" aria-label="Wako Beans, home">
        Wako Beans
      </TLink>
      <nav className="bar-links" aria-label="Main">
        <TLink href="/shop">Shop</TLink>
        <TLink href="/#species" className="bar-hide">
          Species
        </TLink>
        <TLink href="/#brew" className="bar-hide">
          Brew
        </TLink>
        <button type="button" className="bar-bag" onClick={() => setOpen(true)}>
          Bag
          <span className="bar-count" data-bump={bump}>
            {count}
          </span>
          <span className="sr">{count === 1 ? "item" : "items"}, open your bag</span>
        </button>
      </nav>
    </header>
  );
}
