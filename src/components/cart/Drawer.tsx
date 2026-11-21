"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { coffeeBySlug, grindLabel, sizeLabel } from "@/content/coffees";
import { formatPeso } from "@/lib/format";
import { lockScroll } from "@/lib/scroll";
import { FREE_SHIPPING_FROM, lineKey, linePrice, planLabel, totals, useCart } from "@/store/cart";
import { TLink } from "../TLink";
import "@/styles/drawer.css";

/** The bag: slides in from the right over a dark veil. */
export function Drawer() {
  const open = useCart((s) => s.open);
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const pathname = usePathname();
  const { subtotal, discount, shipping, total, count } = totals(lines);
  const goods = subtotal - discount;
  const toFree = Math.max(0, FREE_SHIPPING_FROM - goods);

  // a new page closes the drawer (only if it is open: an idle write would save the bag again)
  useEffect(() => {
    if (useCart.getState().open) setOpen(false);
  }, [pathname, setOpen]);

  useEffect(() => {
    lockScroll(open);
    if (open) {
      opener.current = document.activeElement as HTMLElement | null;
      // a moment later: the drawer has to be showing before anything in it can take the focus
      setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 60);
    } else {
      opener.current?.focus?.({ preventScroll: true });
      opener.current = null;
    }
    if (!open) return;
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab" || !panelRef.current) return;
      // keep the focus inside the drawer while it is open
      const items = panelRef.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [open, setOpen]);

  return (
    <>
      <div className="drawer-veil" data-open={open} onClick={() => setOpen(false)} aria-hidden="true" />
      <div ref={panelRef} className="drawer" data-field data-open={open} role="dialog" aria-modal="true" aria-label="Your bag" data-lenis-prevent>
        <div className="drawer-top">
          <h2>Your bag</h2>
          <button ref={closeRef} type="button" className="drawer-close" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>

        <div className="drawer-lines">
          {lines.length === 0 ? (
            <div className="drawer-empty">
              <p className="lead">Nothing in here yet.</p>
              <TLink href="/shop" className="button" onClick={() => setOpen(false)}>
                See the five coffees
              </TLink>
            </div>
          ) : (
            lines.map((line) => {
              const coffee = coffeeBySlug(line.slug);
              if (!coffee) return null;
              const key = lineKey(line);
              return (
                <div className="line" key={key}>
                  <div className="line-tile" style={{ "--tile": coffee.colors.ground } as React.CSSProperties}>
                    <img src={`/images/bags/${coffee.slug}-sm.webp`} alt="" width={500} height={750} loading="lazy" />
                  </div>
                  <div className="line-body">
                    <p className="line-name">{coffee.name}</p>
                    <p className="num">{formatPeso(linePrice(line))}</p>
                    <p className="line-meta">
                      {sizeLabel(line.size)}, {grindLabel(line.grind).toLowerCase()}
                      {line.plan && line.plan !== "once" ? `, ${planLabel(line).toLowerCase()}` : ""}
                    </p>
                    <div className="stepper">
                      <button type="button" onClick={() => setQty(key, line.qty - 1)} aria-label={`One fewer ${coffee.name}`}>
                        −
                      </button>
                      <output aria-label="Quantity">{line.qty}</output>
                      <button type="button" onClick={() => setQty(key, line.qty + 1)} aria-label={`One more ${coffee.name}`}>
                        +
                      </button>
                    </div>
                    <button type="button" className="line-remove" onClick={() => remove(key)} aria-label={`Remove ${coffee.name}`}>
                      Remove
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {count > 0 && (
          <div className="drawer-foot">
            <p className="small">{toFree > 0 ? `Add ${formatPeso(toFree)} more and shipping is free.` : "Shipping is free on this order."}</p>
            <div className="ship-meter" aria-hidden="true">
              <i style={{ "--p": Math.min(1, goods / FREE_SHIPPING_FROM) } as React.CSSProperties} />
            </div>
            <div className="sum">
              <span>Subtotal</span>
              <span className="num">{formatPeso(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="sum">
                <span>The whole hill, all five together</span>
                <span className="num">−{formatPeso(discount)}</span>
              </div>
            )}
            <div className="sum">
              <span>Shipping</span>
              <span className="num">{shipping ? formatPeso(shipping) : "Free"}</span>
            </div>
            <div className="sum sum--total">
              <span>Total</span>
              <span className="num">{formatPeso(total)}</span>
            </div>
            <TLink href="/checkout" className="button button--wide" sheet="#9c1220">
              Check out
            </TLink>
          </div>
        )}
      </div>
    </>
  );
}
