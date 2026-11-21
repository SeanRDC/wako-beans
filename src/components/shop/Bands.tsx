"use client";

import { useEffect, useRef } from "react";
import { AddToBag } from "@/components/cart/AddToBag";
import { TLink } from "@/components/TLink";
import { coffees, fieldStyle } from "@/content/coffees";
import { formatNumber, formatPeso } from "@/lib/format";
import { gsap } from "@/lib/scroll";
import "@/styles/shop/bands.css";

/** The shelf: one band of colour for each coffee, the bag large and the name larger. */
export function Bands() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".band", el).forEach((band, i) => {
        const dir = i % 2 ? 1 : -1;
        gsap.fromTo(
          band.querySelector(".band-media img"),
          { yPercent: 12, rotate: 7 * dir },
          { yPercent: -8, rotate: -5 * dir, ease: "none", scrollTrigger: { trigger: band, start: "top bottom", end: "bottom top", scrub: 0.4 } },
        );
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={root}>
      {coffees.map((coffee, i) => (
        <article className="band field" key={coffee.slug} style={fieldStyle(coffee)} data-field>
          <TLink href={`/coffee/${coffee.slug}`} className="band-media" sheet={coffee.colors.ground} data-cursor="View" aria-label={`About ${coffee.name}`} tabIndex={-1}>
            <img
              src={`/images/bags/${coffee.slug}.webp`}
              alt={`A 250 g bag of ${coffee.name}`}
              srcSet={`/images/bags/${coffee.slug}-sm.webp 500w, /images/bags/${coffee.slug}.webp 1000w`}
              sizes="(max-width: 860px) 80vw, 40vw"
              width={1000}
              height={1500}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
            />
          </TLink>
          <div className="band-text">
            <h2 className="band-name display lines" data-lines style={{ "--n": coffee.name.length } as React.CSSProperties}>
              <span className="l">
                <span>{coffee.name}</span>
              </span>
            </h2>
            <p className="band-line" data-reveal>
              {coffee.line}
            </p>
            <div className="band-facts" data-reveal style={{ "--i": 1 } as React.CSSProperties}>
              <p>
                {coffee.species} from {coffee.place}, {formatNumber(coffee.altitude)} m
              </p>
              <p>
                {coffee.process}, {coffee.roast.toLowerCase()} roast
              </p>
              <p>{coffee.notes.join(", ")}</p>
            </div>
            <div className="band-buy" data-reveal style={{ "--i": 2 } as React.CSSProperties}>
              <AddToBag slugs={[coffee.slug]} label={`Add to bag · ${formatPeso(coffee.price)}`} />
              <TLink href={`/coffee/${coffee.slug}`} className="link" sheet={coffee.colors.ground}>
                About {coffee.name}
              </TLink>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
