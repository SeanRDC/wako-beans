"use client";

import { useEffect, useRef } from "react";
import { AddToBag } from "@/components/cart/AddToBag";
import { coffees } from "@/content/coffees";
import { formatPeso } from "@/lib/format";
import { SET_OFF } from "@/store/cart";
import { gsap } from "@/lib/scroll";
import { RoastClock } from "./RoastClock";
import "@/styles/home/closing.css";

const setPrice = coffees.reduce((sum, c) => sum + c.price, 0);

/** The last picture: all five in a row, stepping down, and one button for the whole shelf. */
export function Closing() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el.querySelector(".closing-img"),
        { xPercent: -5, scale: 1.06 },
        { xPercent: 0, scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: 0.6 } },
      );
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="closing field" data-field aria-labelledby="closing-title">
      <div className="closing-media">
        <img
          className="closing-img"
          src="/images/row.webp"
          alt="The five Wako Beans bags standing in a row, from Atok at 1,800 metres down to Lipa at 310"
          width={2400}
          height={900}
          loading="lazy"
        />
      </div>
      <h2 id="closing-title" className="head lines" data-lines>
        <span className="l">
          <span>Take the</span>
        </span>
        <span className="l">
          <span style={{ "--i": 1 } as React.CSSProperties}>whole hill</span>
        </span>
      </h2>
      <div className="closing-text">
        <p data-reveal>
          One bag of each, 250 g apiece: four species and 1,490 metres between the first cup and the last. Together they are {formatPeso(SET_OFF)} less than
          bought one by one.
        </p>
        <div data-reveal style={{ "--i": 1 } as React.CSSProperties}>
          <RoastClock />
        </div>
        <div data-reveal style={{ "--i": 2 } as React.CSSProperties}>
          <AddToBag slugs={coffees.map((c) => c.slug)} label={`Add all five · ${formatPeso(setPrice - SET_OFF)}`} />
        </div>
      </div>
    </section>
  );
}
