"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { coffeeBySlug, grindLabel, sizeLabel } from "@/content/coffees";
import { formatPeso } from "@/lib/format";
import { lineKey, linePrice, useCart } from "@/store/cart";
import { TLink } from "../TLink";
import "@/styles/drawer.css";

/** The bag: slides in from the right over a dark veil. */
export function Drawer() {
  const open = useCart((s) => s.open);
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const pathname = usePathname();

  // a new page closes the drawer
  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  return (
    <>
      <div className="drawer-veil" data-open={open} onClick={() => setOpen(false)} aria-hidden="true" />
      <div className="drawer" data-open={open} role="dialog" aria-modal="true" aria-label="Your bag" data-lenis-prevent>
        <div className="drawer-top">
          <h2>Your bag</h2>
          <button type="button" className="drawer-close" onClick={() => setOpen(false)}>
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
              return (
                <div className="line" key={lineKey(line)}>
                  <div className="line-tile" style={{ "--tile": coffee.colors.ground } as React.CSSProperties}>
                    <img src={`/images/bags/${coffee.slug}-sm.webp`} alt="" width={500} height={750} loading="lazy" />
                  </div>
                  <div className="line-body">
                    <p className="line-name">{coffee.name}</p>
                    <p className="num">{formatPeso(linePrice(line))}</p>
                    <p className="line-meta">
                      {line.qty} × {sizeLabel(line.size)}, {grindLabel(line.grind).toLowerCase()}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
