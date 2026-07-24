"use client";

import { useEffect, useState } from "react";
import { AddToBag } from "@/components/cart/AddToBag";
import { coffees, fieldStyle } from "@/content/coffees";
import { formatPeso } from "@/lib/format";
import { formatDay, nextRoast, weekIndex } from "@/lib/roast";
import "@/styles/home/closeup.css";

/** A wall of beans, close, and one card: the coffee this week's roast is built around. */
export function Closeup() {
  // Which coffee leads changes with each week's roast, so it is worked out on the visitor's clock.
  const [now, setNow] = useState<Date | null>(null);
  const coffee = coffees[now ? weekIndex(now, coffees.length) : 0];
  const day = now ? formatDay(nextRoast(now).roast) : null;

  useEffect(() => setNow(new Date()), []);

  return (
    <section className="closeup" data-field data-bar="clear" data-bar-ink="#ffffff" aria-labelledby="week-name">
      <img className="closeup-img" src="/images/beans/bed.webp" alt="Roasted coffee beans of four species, seen close" width={1920} height={1080} loading="lazy" />
      <div className="closeup-grid">
        <div className="closeup-card field" style={fieldStyle(coffee)} data-reveal>
          <h2 id="week-name" className="head">
            {coffee.name}
          </h2>
          <p>{day ? `This week's roast, on ${day}` : "This week's roast"}</p>
          <p className="num">
            {formatPeso(coffee.price)} for 250 g
          </p>
          <div className="closeup-thumb">
            <img src={`/images/bags/${coffee.slug}-sm.webp`} alt="" width={500} height={750} loading="lazy" />
          </div>
          <AddToBag slugs={[coffee.slug]} label="Add to bag" className="button button--wide" />
        </div>
      </div>
    </section>
  );
}
